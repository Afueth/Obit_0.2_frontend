/*
 Created on 29-07-2025
 Project: frontend
 Author: Afueth Thomas
*/
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function GenerateDelimitedOKApi(payload) {
  try {
    const res = await axios.post(
      `${API_BASE_URL}/api/generate_delimited_ok`,
      payload,
      { headers: { "Content-Type": "application/json" } }
    );
    return { ok: true, status: res.status, data: res.data };
  } catch (err) {
    return {
      ok: false,
      status: err?.response?.status ?? 0,
      data: err?.response?.data,
      message: err?.message || "Network/Server error",
    };
  }
}
