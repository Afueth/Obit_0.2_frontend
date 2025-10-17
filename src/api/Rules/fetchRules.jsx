/*
 Created on 4/15/2025
 Project: frontend
 Author: Donis Abraham
*/


import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function fetchRulesView(data) {
    try {
        const response = await axios.post(`${API_BASE_URL}/api/fetch_flow_rule`,data);
        return response.data;
    } catch (error) {
        console.error("Error fetching locked positions:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}
