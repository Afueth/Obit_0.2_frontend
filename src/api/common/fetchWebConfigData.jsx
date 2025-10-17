/*
 Created on 05-04-2025
 Project: frontend
 Author: Donis Abraham
*/
import axios from "axios";
import {API_BASE_URL} from "@/configs/config.jsx";

export default async function fetchWebConfigData() {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/fetch_web_config`, {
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