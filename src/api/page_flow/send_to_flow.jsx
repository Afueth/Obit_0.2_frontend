/*
  send_to_flow.jsx (ASYNC SUBMIT + POLLING)
  - Replaces /submit-sync with /submit + /status polling + /result fetch
  - Keeps the SAME return shape as before (ok:true, data:{pdf_base64...})
  - So Page_flow.jsx and cards.jsx continue to work without UI rewrite.
*/

import { API_BASE_URL } from "@/configs/config";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function sendToFlow(payload, options = {}) {
  const queueApiBase = `${API_BASE_URL}/api/pageflow-queue`;

  // Each network call timeout (keep small, because we do many quick calls)
  const requestTimeoutMs = options.request_timeout || 20000;

  // Total time we are willing to wait for a JOB to finish (can be > 300s safely now)
  // Example: 30 minutes
  const maxWaitMs = options.max_wait || 30 * 60 * 1000;

  const pollIntervalMs = options.poll_interval || 3000;

  // ---------------------------
  // Infer unit_code/edition safely
  // ---------------------------
  const inferFromFirst = (arr) => {
    const first = Array.isArray(arr) && arr.length ? arr[0] : null;
    return {
      unit_code: first?.Location || first?.unit_code || first?.unit || "UNKNOWN",
      edition: first?.Edition ?? first?.edition ?? 1,
    };
  };

  const inferred = Array.isArray(payload) ? inferFromFirst(payload) : { unit_code: "UNKNOWN", edition: 1 };
  const unitCode = options.unit_code || inferred.unit_code || "UNKNOWN";
  const edition = options.edition ?? inferred.edition ?? 1;

  // ---------------------------
  // Flatten payload like your existing logic
  // ---------------------------
  const isGroupedPayload = payload !== null && typeof payload === "object" && !Array.isArray(payload);

  let flatItems = [];
  let groupedData = null;

  if (isGroupedPayload) {
    groupedData = payload;
    for (const key of Object.keys(payload)) {
      const arr = payload[key];
      if (Array.isArray(arr)) flatItems.push(...arr);
    }
  } else if (Array.isArray(payload)) {
    flatItems = payload;

    if (unitCode.toUpperCase() === "OK" && flatItems.length > 0) {
      groupedData = {};
      for (const item of flatItems) {
        const district = item?.District || item?.DistrictGroup || "OK";
        if (!groupedData[district]) groupedData[district] = [];
        groupedData[district].push(item);
      }
    }
  } else {
    return {
      ok: false,
      status: 400,
      data: null,
      message: "Invalid payload: must be array or object",
      url: `${queueApiBase}/submit`,
      duration: 0,
    };
  }

  // ---------------------------
  // Build complete payload for backend queue
  // ---------------------------
  const completePayload = {
    obituaries: flatItems,
    unit_code: unitCode,
    edition: edition,
    request_payload: {
      timestamp: new Date().toISOString(),
      count: flatItems.length,
      unit_code: unitCode,
      edition: edition,
    },
  };

  if (groupedData && unitCode.toUpperCase() === "OK") {
    completePayload.request_payload.grouped_obituaries = groupedData;
    completePayload.request_payload.obituaries_format = "grouped_in_request_payload";
  } else {
    completePayload.request_payload.obituaries_format = "flat_list";
  }

  const startTime = Date.now();

  // Helper: fetch with timeout
  const fetchWithTimeout = async (url, fetchOptions = {}) => {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), requestTimeoutMs);
    try {
      const res = await fetch(url, { ...fetchOptions, signal: controller.signal });
      return res;
    } finally {
      clearTimeout(t);
    }
  };

  try {
    // =========================================================
    // STEP 1: Submit job quickly (NO LONG WAIT)
    // =========================================================
    const submitUrl = `${queueApiBase}/submit`;
    console.log(`🔵 [SEND_TO_FLOW] Submit -> ${submitUrl} unit=${unitCode} ed=${edition} count=${flatItems.length}`);

    const submitRes = await fetchWithTimeout(submitUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(completePayload),
    });

    const submitData = await submitRes.json().catch(() => null);

    if (!submitRes.ok || !submitData?.job_id) {
      return {
        ok: false,
        status: submitRes.status,
        data: submitData,
        message: submitData?.detail || submitRes.statusText || "Submit failed",
        url: submitUrl,
        duration: ((Date.now() - startTime) / 1000).toFixed(1),
      };
    }

    const jobId = submitData.job_id;
    console.log(`✅ [SEND_TO_FLOW] Job submitted: ${jobId}`);

    // =========================================================
    // STEP 2: Poll status until completed/failed
    // =========================================================
    const statusUrl = `${queueApiBase}/status/${jobId}`;
    const resultUrl = `${queueApiBase}/result/${jobId}`;
    const deadline = Date.now() + maxWaitMs;

    while (true) {
      if (Date.now() > deadline) {
        return {
          ok: false,
          status: 408,
          data: { job_id: jobId },
          message: `Job ${jobId} not completed within ${(maxWaitMs / 1000).toFixed(0)}s (still running on backend).`,
          url: statusUrl,
          duration: ((Date.now() - startTime) / 1000).toFixed(1),
          job_id: jobId,
          isTimeout: true,
        };
      }

      const stRes = await fetchWithTimeout(statusUrl, { method: "GET" });
      const stData = await stRes.json().catch(() => null);

      if (!stRes.ok) {
        // transient read error: wait and retry
        await sleep(pollIntervalMs);
        continue;
      }

      const st = (stData?.status || "").toLowerCase();
      console.log(`🟡 [SEND_TO_FLOW] job=${jobId} status=${st}`);

      if (st === "failed") {
        return {
          ok: false,
          status: 500,
          data: stData,
          message: stData?.error_message || `Job ${jobId} failed`,
          url: statusUrl,
          duration: ((Date.now() - startTime) / 1000).toFixed(1),
          job_id: jobId,
        };
      }

      if (st === "completed") {
        // =========================================================
        // STEP 3: Fetch final result (PDF/SLA)
        // =========================================================
        const rRes = await fetchWithTimeout(resultUrl, { method: "GET" });
        const rData = await rRes.json().catch(() => null);

        if (!rRes.ok) {
          return {
            ok: false,
            status: rRes.status,
            data: rData,
            message: rData?.detail || rRes.statusText || "Result fetch failed",
            url: resultUrl,
            duration: ((Date.now() - startTime) / 1000).toFixed(1),
            job_id: jobId,
          };
        }

        return {
          ok: true,
          status: 200,
          data: {
            ...rData,
            job_id: jobId,
            queue_processing: true,
          },
          url: resultUrl,
          duration: ((Date.now() - startTime) / 1000).toFixed(1),
          job_id: jobId,
        };
      }

      await sleep(pollIntervalMs);
    }
  } catch (err) {
    console.error("❌ [SEND_TO_FLOW] Exception:", err);
    return {
      ok: false,
      status: err?.name === "AbortError" ? 408 : 0,
      data: null,
      message: err?.name === "AbortError" ? "Network request timeout" : err?.message || "Network error",
      url: `${queueApiBase}/submit`,
      duration: ((Date.now() - startTime) / 1000).toFixed(1),
    };
  }
}
