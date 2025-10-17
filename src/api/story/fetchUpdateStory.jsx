/*
 Created on 04-04-2025
 Project: frontend
 Author: Afueth Thomas
*/

import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function FetchStoryById(data) {
    try {
        // Ensure story_id is an integer
        const payload = {
            ...data,
            story_id: data.story_id ? parseInt(data.story_id, 10) : undefined,
            id: data.id ? parseInt(data.id, 10) : undefined
        };

        const response = await axios.post(`${API_BASE_URL}/api/fetchStoryUpdate`, payload, {
            headers: {
                "Content-Type": "application/json",
            },
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching story by ID:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}
