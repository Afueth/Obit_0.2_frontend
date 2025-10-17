/*
 Created on 10-02-2025
 Project: frontend
 Author: Donis Abraham
*/

import {API_BASE_URL} from "@/configs/config.jsx";
import axios from "axios";

const fetchTeams = async ()=>{
    const api = API_BASE_URL + "/api/teams";
    const response = await axios.get(api);
    return response.data
}
export default fetchTeams;