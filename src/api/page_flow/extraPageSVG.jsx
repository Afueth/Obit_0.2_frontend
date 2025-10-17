/*
 Created on 4/22/2025
 Project: frontend
 Author: Donis Abraham
*/
import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

export default async function ExtraPageSVG({ file, TB, width, height }) {
    try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("TB", TB);
        formData.append("width", width);
        formData.append("height", height);

        const response = await axios.post(`${API_BASE_URL}/api/add-rectangle`, formData, {
            headers: {
            },
            responseType: 'blob',
        });

        return response.data; // SVG blob
    } catch (error) {
        console.error("Error adding rectangle:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}
