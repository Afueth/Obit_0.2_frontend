/*
 Created on 28-08-2025
 Updated on 01-09-2025
 Project: frontend - PDF Generation Support with Enhanced Features
 Author: Afueth Thomas
*/
import axios from "axios";

/**
 * Send advertisement flow payload with enhanced PDF generation support
 */
export default async function sendToAdvt(
  payload,
  { host = "172.30.0.153", port = 80, path = "/flow-advertisement", timeout = 600000 } = {}  // 10 minutes for all editions
) {
  const base = port && port !== 80 ? `http://${host}:${port}` : `http://${host}`;
  const url = path ? `${base}${path.startsWith("/") ? path : `/${path}`}` : base;

  try {
    console.log("Sending enhanced PDF generation request to:", url);
    console.log("Payload:", JSON.stringify(payload, null, 2));
    console.log("Features: PDF-only advtFlow, XML fallback, layout copy mode");
    
    const res = await axios.post(url, payload, {
      headers: { 
        "Content-Type": "application/json",
        "Accept": "application/json",
        "X-Processing-Mode": "enhanced-multi-edition"
      },
      timeout,
      validateStatus: (s) => s >= 200 && s < 300,
    });
    
    console.log("Enhanced PDF generation response:", res.data);
    console.log("Processing mode:", res.data.summary?.processing_mode || "Unknown");
    console.log("XML available:", res.data.summary?.xml_available || false);
    
    return { ok: true, status: res.status, data: res.data, url };
  } catch (err) {
    console.error("Enhanced PDF generation request error:", err);
    
    return {
      ok: false,
      status: err?.response?.status ?? 0,
      data: err?.response?.data,
      message: err?.message || "Network/Server error",
      url,
    };
  }
}
