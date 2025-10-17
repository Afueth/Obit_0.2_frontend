/*
 Created on 15-03-2025
 Project: frontend
 Author: Afueth Thomas
*/

import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function fetchLockedPositions(id) {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/fetchlockedpositions/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching locked positions:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}
