/*
 Created on 18-03-2025
 Project: frontend
 Author: Afueth Thomas
*/
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function fetchRoles() {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/roles`, {
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error fetching roles:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}
