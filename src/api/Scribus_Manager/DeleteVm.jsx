/*
 Created on 25-02-2025
 Project: frontend
 Author: Donis Abraham
*/

import {API_BASE_URL} from "@/configs/config.jsx";



export default async function deleteVm(VM_ip) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/vm/${VM_ip}`, {
                method: "DELETE",
            });
            return await response.json();
        } catch (err) {
            console.log(err.message);
        }
}
