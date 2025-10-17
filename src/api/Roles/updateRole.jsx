/*
 Created on 20-03-2025
 Project: frontend
 Author: Afueth Thomas
*/
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function updateRole(roleId, groupName, permissions, status) {
    try {
        const response = await axios.put(`${API_BASE_URL}/api/roles/${roleId}`, {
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
        console.error("Error updating role:", error.response?.data || error.message);
        return { error: error.response?.data || "Failed to update role" };
    }
}