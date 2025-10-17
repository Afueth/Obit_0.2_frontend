/*
 Created on 06-03-2025
 Project: frontend
 Author: Donis Abraham
*/
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";


export default async function CreateStoryID(data) {
    try {
        const response = await axios.post(`${API_BASE_URL}/api/create_story_id`,data,{
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error while creating story id:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}

