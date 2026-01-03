/*
 Created on 03-02-2025
 Project: frontend
 Author: Afueth Thomas
 Re-created: 02-01-2026
*/

import { API_BASE_URL } from "@/configs/config.jsx";

export default async function getWorkers() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/scribus-workers/list`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Try to parse JSON (most FastAPI responses are JSON)
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      // If backend sends {detail: "..."} / {message: "..."} / {details: "..."}
      const msg =
        data?.detail ||
        data?.message ||
        data?.details ||
        `Failed to fetch workers (HTTP ${response.status})`;
      throw new Error(msg);
    }

    return data;
  } catch (error) {
    console.error("getWorkers error:", error);
    throw error;
  }
}
