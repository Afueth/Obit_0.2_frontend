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

export async function loadPageFlowSchedule() {
    try {
        const { data } = await apiClient.get('/api/page-flow-rules/page-flow-schedule/load');
        return data;
    } catch (error) {
        console.error('Failed to load page flow schedule:', error);
        throw new Error(error.response?.data?.detail || 'Failed to load schedule');
    }
}

export async function savePageFlowSchedule(body) {
    try {
        const { data } = await apiClient.post('/api/page-flow-rules/page-flow-schedule/save', body);
        return data;
    } catch (error) {
        console.error('Failed to save page flow schedule:', error);
        throw new Error(error.response?.data?.detail || 'Failed to save schedule');
    }
}


export async function deletePageFlowSchedule() {
    try {
        const { data } = await apiClient.delete('/api/page-flow-rules/page-flow-schedule/delete');
        return data;
    } catch (error) {
        console.error('Failed to delete page flow schedule:', error);
        throw new Error(error.response?.data?.detail || 'Failed to delete schedule');
    }
}



export async function savePageFlowPriority(body) {
    try {
        const { data } = await apiClient.post('/api/page-flow-rules/page-flow-priority/save', body);
        return data;
    } catch (error) {
        console.error('Failed to save page flow schedule:', error);
        throw new Error(error.response?.data?.detail || 'Failed to save schedule');
    }
}



export async function saveDMFlowPriority(body) {
    try {
        const { data } = await apiClient.post('/api/ok-flow-rules/dm-flow-priority/save', body);
        console.log('saveDMFlowPriority', data)
        return data;
    } catch (error) {
        console.error('Failed to save page flow schedule:', error);
        throw new Error(error.response?.data?.detail || 'Failed to save schedule');
    }
}

export async function saveDKFlowPriority(body) {
    try {
        const { data } = await apiClient.post('/api/ok-flow-rules/dk-flow-priority/save', body);
        return data;
    } catch (error) {
        console.error('Failed to save page flow schedule:', error);
        throw new Error(error.response?.data?.detail || 'Failed to save schedule');
    }
}
