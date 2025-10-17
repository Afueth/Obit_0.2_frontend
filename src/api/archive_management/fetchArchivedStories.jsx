/*
 Created on 05-04-2025
 Project: frontend
 Author: Afueth
*/

import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function fetchArchivedStories(date, unit_id = null) {
    try {
        const queryParams = new URLSearchParams({ date });
        if (unit_id) {
            queryParams.append("unit_id", unit_id);
        }

        const response = await axios.get(`${API_BASE_URL}/api/archived-stories?${queryParams.toString()}`, {
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error fetching archived stories:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}
