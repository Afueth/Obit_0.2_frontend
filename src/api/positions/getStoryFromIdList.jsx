/*
 Created on 03-04-2025
 Project: frontend
 Author: Donis Abraham
*/

import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";


export default async function GetStoryFromIdList(data) {
    try {
        const response = await axios.post(`${API_BASE_URL}/api/fetch_stories_content`, data, {
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error adding Flow Rule:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}
