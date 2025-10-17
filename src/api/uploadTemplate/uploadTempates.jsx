/*
 Created on 02-04-2025
 Project: frontend
 Author: Donis Abraham
*/

import axios from "axios";
import {API_BASE_URL} from "@/configs/config.jsx";

export default async function UploadTempates(data) {
    try {
        const response = await axios.post(`${API_BASE_URL}/api/upload_template`, data,{
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error Uploading Template:", error.response?.data || error.message);
        return {error: error.response?.data || "Something went wrong"};
    }
}