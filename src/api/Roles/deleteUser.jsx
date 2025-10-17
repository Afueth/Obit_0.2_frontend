/*
 Created on 20-03-2025
 Project: frontend
 Author: Afueth Thomas
*/
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function deleteUser(userId) {
    try {
        const response = await axios.delete(`${API_BASE_URL}/api/users/${userId}`, {
            headers: {
                "Content-Type": "application/json",
            },
        });
        return response.data;
    } catch (error) {
        console.error("Error deleting user:", error.response?.data || error.message);
        return { error: error.response?.data || "Failed to delete user" };
    }
}