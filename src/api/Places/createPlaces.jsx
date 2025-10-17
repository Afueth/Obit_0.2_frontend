/*
 Created on 08-04-2025
 Project: frontend
 Author: Donis Abraham
*/

import axios from "axios";
import { API_BASE_URL } from "@/configs/config.jsx";


export default async function CreatePlaces(data) {
    try {
        const response = await axios.post(`${API_BASE_URL}/api/create_place`,  data,{
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        return { error: error.response?.data || "Something went wrong" };
    }
}
