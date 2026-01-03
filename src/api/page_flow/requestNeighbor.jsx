/*
 Created on 03-02-2025
 Project: frontend
 Author: Afueth Thomas
*/

import { API_BASE_URL } from "@/configs/config.jsx";

export default async function requestNeighbor(payload) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/request-neighbor-stories`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const msg =
        data?.detail ||
        data?.message ||
        data?.details ||
        "Failed to request neighbor stories";
      throw new Error(msg);
    }

    return data;
  } catch (error) {
    console.error("requestNeighbor error:", error);
    throw error;
  }
}
