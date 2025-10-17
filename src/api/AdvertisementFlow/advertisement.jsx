// src/api/AdvertisementFlow/advertisement.jsx
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

// Configure axios defaults for better error handling
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
});

// Add response interceptor for better error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    throw error;
  }
);

export async function loadAdvtSchedule() {
  try {
    const { data } = await apiClient.get('/api/advt-schedule');
    return data;
  } catch (error) {
    console.error('Failed to load advertisement schedule:', error);
    throw new Error(error.response?.data?.detail || 'Failed to load schedule');
  }
}

export async function saveAdvtSchedule(body) {
  try {
    const { data } = await apiClient.post('/api/advt-schedule/save', body);
    return data;
  } catch (error) {
    console.error('Failed to save advertisement schedule:', error);
    throw new Error(error.response?.data?.detail || 'Failed to save schedule');
  }
}

export async function deleteAdvtSchedule() {
  try {
    const { data } = await apiClient.delete('/api/advt-schedule');
    return data;
  } catch (error) {
    console.error('Failed to delete advertisement schedule:', error);
    throw new Error(error.response?.data?.detail || 'Failed to delete schedule');
  }
}


