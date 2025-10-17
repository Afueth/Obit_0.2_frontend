/*
 Created on 08-03-2025
 Project: frontend
 Author: Donis Abraham
*/
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";


export default async function FetchUnitsMailID() {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/fetch_units_emails`, {
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        return { error: error.response?.data || "Something went wrong" };
    }
}
