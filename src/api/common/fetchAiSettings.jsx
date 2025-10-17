/*
 Created on 05-03-2025
 Project: frontend
 Author: Donis Abraham
*/
import axios from "axios";
import {API_BASE_URL} from "@/configs/config.jsx";

export default async function FetchAiSettings() {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/fetch_ai_settings`, {
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error adding VM:", error.response?.data || error.message);
        return {error: error.response?.data || "Something went wrong"};
    }
}