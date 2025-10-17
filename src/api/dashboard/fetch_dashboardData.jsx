import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export async function fetchRecentStories(userId) {
  if (!userId) {
    throw new Error("User ID is required to fetch recent stories");
  }

  const response = await axios.get(`${API_BASE_URL}/api/recent_stories`, {
    params: { user_id: userId },
  });

  return response.data;
}

export async function fetchDashboardSummary() {
  const response = await axios.get(`${API_BASE_URL}/api/summary`);
  return response.data;
}
