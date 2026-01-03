/*
 Created on 12-12-2025
 Project: frontend
 Author: Billan
*/

import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";


export default async function BgRemover_B(formData) {
    try {
        const response = await axios.post(
            `${API_BASE_URL}/api/remove-bg-b`,
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            }
        );
        return response.data; // contains { image1: "...base64..." }
    } catch (error) {
        console.error("Error uploading image:", error);
        alert("Upload failed.");
        return null;
    }
}

