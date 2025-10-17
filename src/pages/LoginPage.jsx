/*
 Created on 23-01-2025
 Project: frontend
 Author: Donis Abraham
*/

import {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import {useLocalStorage} from "../hooks/useLocalStorage.jsx";
import '../assets/styles/login.css'
import logo from "../assets/images/logo.png"
import {ToastContainer, toast} from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'
import {faUser, faLock} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import login from "../api/login/login.jsx";
import {useDispatch} from "react-redux";
import {setUserDetails} from "@/redux_context/Userdetails.jsx";
import GetUserDetails from "@/api/dashboard/get_user_Details.jsx";


const Login = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const fetch_userdetails = async () => {
        const jsondata={
            "jwt_token":localStorage.getItem("access_token"),
        }
        const response = await GetUserDetails(jsondata)
        if (response)
        {
            dispatch(setUserDetails({
                UserName: response?.data?.userdata?.username,
                FirstName: response?.data?.userdata?.firstname,
                LastName: response?.data?.userdata?.lastname,
                EmployeeID: response?.data?.userdata?.employee_id,
                Unit: response?.data?.unit?.unit_name,
                unitCode: response?.data?.unit?.unit_code,
                Bureau: response?.data?.bureau?.bureau_name,
                bureauCode: response?.data?.bureau?.bureau_code,
                Role: response?.data?.role,
            }))
            localStorage.setItem("unit",response?.data?.unit?.unit_code)
            localStorage.setItem("bureau",response?.data?.bureau?.bureau_code)
        }
    }


    const {setToken} = useLocalStorage();
    const handleSubmit = async () => {
        try {
            if (username.length === 0) {
                toast("username has left blank!")
            } else if (password.length === 0) {
                toast("password has left blank")
            } else {
                const response = await login(username, password);
                localStorage.setItem("permissions", JSON.stringify(response.permission))
                if (response.message) {
                    toast(response.message)
                } else if (response.access_token) {
                    setToken(response.access_token)
                    await fetch_userdetails()
                    toast("Hi " + username + " Welcome to MM Obit")
                    setTimeout(() => {
                        navigate("/dashboard")
                    }, 800);

                }
            }
        } catch (error) {
            if (error.message === "Network Error") {
                toast("Network error. Please check your internal network connection and try again.");
                setTimeout(() => {
                    navigate("/Error")
                }, 2000);
            } else {
                console.error("An error occurred:", error);
                toast("An error occurred while logging in. Please try again later.");
            }
        }

    };

    const handleEnterKey = (e) => {
        if (e.key === 'Enter') {
            if (username.length !== 0 && password.length !== 0) {
                handleSubmit();
            }
        }
    }
    return (
        <div className="containers" id="particles-js">
            <ToastContainer/>
            <div className="forms-container">
                <div className="signin-signup">
                    <form>
                        <div className="avatar"></div>
                        <img src={logo} alt="Avatar" className="avatar"/>
                        <span className="flex flex-col justify-center items-center">
                        <h2 className="title">Welcome to Manorama </h2>
                        <h2 className="title">Smart Obit</h2>
                        </span>
                        <div className="msg"></div>
                        <div className="input-field">
                            <FontAwesomeIcon icon={faUser} className="icon"></FontAwesomeIcon>
                            <input type="text" name="username" id="username" placeholder="Username"
                                   onChange={(e) => setUsername(e.target.value)} onKeyDown={handleEnterKey}/>
                        </div>
                        <div className="input-field">
                            <FontAwesomeIcon icon={faLock} className="icon"></FontAwesomeIcon>
                            <input type="password" name="password" id="password" placeholder="Password"
                                   onChange={(e) => setPassword(e.target.value)} onKeyDown={handleEnterKey}/>
                        </div>
                        <input type="button" className="btns solid" name="submit" id="submit" value="Login"
                               onClick={handleSubmit}/>
                    </form>
                </div>
            </div>
        </div>
    );
}
export default Login
