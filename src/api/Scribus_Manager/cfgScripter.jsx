/*
 Created on 25-02-2025
 Project: frontend
 Author: Donis Abraham
*/


import axios from "axios";
import {API_BASE_URL} from "@/configs/config.jsx";

export default async function PyScripterOK(data) {
    try {
        const response = await axios.post(`${API_BASE_URL}/api/upload_script_ok`, data, {
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error while uploading new preference:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}