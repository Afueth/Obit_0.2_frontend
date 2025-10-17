/*
 Created on 12-08-2025
 Project: frontend
 Author: Afueth Thomas
 FIXED: Increased timeout to 300 seconds for PageFlow processing
*/
import axios from "axios";

/**
 * Send JSON payload to the Flow receiver at 172.30.0.153.
 * FIXED: Increased timeout from 180s to 300s (5 minutes)
 */
export default async function sendToFlow(
  payload,
  { host = "172.30.0.153", port = 80, path = "/upload-and-process", timeout = 300000 } = {}  // INCREASED TO 5 MINUTES
) {
  const base = port && port !== 80 ? `http://${host}:${port}` : `http://${host}`;
  const url = path ? `${base}${path.startsWith("/") ? path : `/${path}`}` : base;

  console.log(`🚀 Starting PageFlow request to: ${url}`);
  console.log(`⏰ Timeout: ${timeout/1000} seconds`);
  console.log(`📤 Payload:`, payload);

  const startTime = Date.now();
  
  try {
    const res = await axios.post(url, payload, {
      headers: { "Content-Type": "application/json" },
      timeout,  // Now 300 seconds (5 minutes)
      validateStatus: (s) => s >= 200 && s < 300,
    });
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`✅ Request completed in ${duration}s`);
    console.log(`📥 Response data:`, res.data);
    
    return { ok: true, status: res.status, data: res.data, url, duration };
    
  } catch (err) {
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    
    console.error(`❌ Request failed after ${duration}s:`, err);
    
    // Enhanced error handling for timeouts
    if (err.code === 'ECONNABORTED' && err.message.includes('timeout')) {
      console.error(`⏰ TIMEOUT: Request exceeded ${timeout/1000} seconds`);
      return {
        ok: false,
        status: 408,  // Request Timeout
        data: null,
        message: `Processing timeout after ${timeout/1000} seconds. The layout may still be completing on the server.`,
        url,
        isTimeout: true,
        duration
      };
    }
    
    return {
      ok: false,
      status: err?.response?.status ?? 0,
      data: err?.response?.data,
      message: err?.message || "Network/Server error",
      url,
      duration
    };
  }
}
