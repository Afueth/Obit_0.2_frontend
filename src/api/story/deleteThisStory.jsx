/*
 Created on 16-03-2025
 Project: frontend
 Author: Donis Abraham
*/

import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";


export default async function DeleteThisStory(data) {
    data['story_id'] = String(data['story_id']);
    try {
        const response = await axios.post(`${API_BASE_URL}/api/delete_story`, data, {
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error While setting up App settings:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}
