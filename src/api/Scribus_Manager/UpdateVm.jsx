/*
 Created on 25-02-2025
 Project: frontend
 Author: Donis Abraham
*/

import axios from "axios";
import {API_BASE_URL} from "@/configs/config.jsx";

export default async function updateVm(data) {
    try {
        const response = await axios.put(`${API_BASE_URL}/api/update_vm`, data, {
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error adding VM:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}