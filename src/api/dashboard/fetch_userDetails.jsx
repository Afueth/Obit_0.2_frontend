import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export async function fetchUserDetails() {
  const accessToken = localStorage.getItem("access_token");
  if (!accessToken) {
    throw new Error("Access token not found");
  }

  const response = await axios.get(`${API_BASE_URL}/api/fetch_user_info`, {
    params: { access_token: accessToken },
  });

  return response.data;
}
