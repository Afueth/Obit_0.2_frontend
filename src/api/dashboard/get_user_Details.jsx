/*
 Created on 06-03-2025
 Project: frontend
 Author: Afueth Thomas
*/
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";


export default async function GetUserDetails(data) {
    try {
        const response = await axios.post(`${API_BASE_URL}/api/fetch_user_pref`, data, {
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
