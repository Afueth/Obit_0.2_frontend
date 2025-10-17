/*
 Created on 27-02-2025
 Project: frontend
 Author: Donis Abraham
*/
import axios from "axios";

export default async function start_xdvc(ip,port) {
    try {
        console.log("ip | port",ip,port);
        const response = await axios.post(`http://${ip}:${port}/start_xdvc`,{
            headers: {
                "Content-Type": "application/json",
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error fetching API:", error.response?.data || error.message);
        return { error: error.response?.data || "Something went wrong" };
    }
}