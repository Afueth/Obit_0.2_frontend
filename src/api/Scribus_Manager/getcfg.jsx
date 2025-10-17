/*
 Created on 25-02-2025
 Project: frontend
 Author: Donis Abraham
*/
import axios from "axios";
import {API_BASE_URL} from "@/configs/config.jsx";

export default async function getScriptOk() {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/get_okscript`, {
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