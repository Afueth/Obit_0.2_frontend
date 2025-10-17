/*
 Created on 04-03-2025
 Project: frontend
 Author: Donis Abraham
*/


import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";

const fetchPlacewithDID = async (id) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/api/fetch_place/${id}`, null, {
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error fetching places:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
};

export default fetchPlacewithDID;
