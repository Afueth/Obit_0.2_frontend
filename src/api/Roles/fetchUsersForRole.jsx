/*
 Created on 20-03-2025
 Project: frontend
 Author: Afueth Thomas
*/
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function fetchUsersForRole(roleId) {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/roles/${roleId}/users`, {
            headers: {
                "Content-Type": "application/json",
            },
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching users for role:", error.response?.data || error.message);
        return { error: error.response?.data || "Failed to fetch users" };
    }
}