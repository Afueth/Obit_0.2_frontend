/*
 Created on 05-04-2025
 Project: frontend
 Author: Billan
*/

import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";


export default async function AnniversaryStories(data) {
    try {
        const response = await axios.post(`${API_BASE_URL}/api/anniversary_stories`,data, {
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
