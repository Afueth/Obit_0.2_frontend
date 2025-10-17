/*
 Created on 09-04-2025
 Project: frontend
 Author: Donis Abraham
*/

import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";


export default async function PhotosUpload(formData) {
    try {
        const response = await axios.post(`${API_BASE_URL}/api/upload_photos`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    } catch (error) {
        console.error("Error uploading zip:", error);
        alert("Upload failed.");
    }
}
