/*
 Created on 20-03-2025
 Project: frontend
 Author: Afueth Thomas
*/
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function createRole(groupName, permissions, status) {
    try {
        const response = await axios.post(`${API_BASE_URL}/api/roles`, {
            group_name: groupName,
            permissions: JSON.stringify(permissions),
            status: status,
        }, {
            headers: {
                "Content-Type": "application/json",
            },
        });
        return response.data;
    } catch (error) {
        console.error("Error creating role:", error.response?.data || error.message);
        return { error: error.response?.data || "Failed to create role" };
    }
}