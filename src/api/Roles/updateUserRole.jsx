/*
 Created on 20-03-2025
 Project: frontend
 Author: Afueth Thomas
*/
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function updateUserRole(userId, roleId) {
    try {
        const response = await axios.put(`${API_BASE_URL}/api/users/${userId}/role`, {
            role: roleId,
        }, {
            headers: {
                "Content-Type": "application/json",
            },
        });
        return response.data;
    } catch (error) {
        console.error("Error updating user role:", error.response?.data || error.message);
        return { error: error.response?.data || "Failed to update user role" };
    }
}