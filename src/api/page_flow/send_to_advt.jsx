// src/api/page_flow/send_to_advt.jsx

import axios from "axios";
import { API_BASE_URL } from "@/configs/config";

export default async function sendToAdvt(payload, { timeout = 600000 } = {}) {
  const queueApiBase = `${API_BASE_URL}/api/pageflow-queue`;   // ✅ NOT /advt-queue
  const url = `${queueApiBase}/advt-submit-sync`;              // ✅ matches swagger

  const unitCode =
    payload.unit_code || payload.unitCode || payload.unit || "UNKNOWN";
  const edition = payload.edition || 1;

  const submitPayload = {
    job_type: "advt",
    unit_code: unitCode,
    edition,
    advt_payload: payload,
    request_payload: {
      timestamp: new Date().toISOString(),
    },
  };

  try {
    console.log("📨 [ADVT-QUEUE] Submitting advertisement job:", url);
    console.log("Payload:", JSON.stringify(submitPayload, null, 2));

    const res = await axios.post(url, submitPayload, {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      timeout,
      validateStatus: (s) => s >= 200 && s < 300,
    });

    console.log("✅ [ADVT-QUEUE] Response:", res.data);

    return {
      ok: true,
      status: res.status,
      data: { ...res.data, queue_processing: true },
      url,
    };
  } catch (err) {
    console.error("❌ [ADVT-QUEUE] Error:", err);
    return {
      ok: false,
      status: err?.response?.status ?? 0,
      data: err?.response?.data,
      message: err?.message || "Network/Server error",
      url,
    };
  }
}
