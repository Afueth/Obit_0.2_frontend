/*
 Created on 06-03-2025
 Project: frontend
 Author: Donis Abraham
*/


import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    UserName: "",
    FirstName: "",
    LastName: "",
    EmployeeID: "",
    Unit: "",
    unitCode: "",
    Bureau: "",
    bureauCode: "",
    Role: ""
};

const UserDetails = createSlice({
    name: "UserDetails",
    initialState,
    reducers: {
        setUserDetails: (state, action) => {
            const {
                UserName,
                FirstName,
                LastName,
                EmployeeID,
                Unit,
                unitCode,
                Bureau,
                bureauCode,
                Role
            } = action.payload;

            state.UserName = UserName || "";
            state.FirstName = FirstName || "";
            state.LastName = LastName || "";
            state.EmployeeID = EmployeeID || "";
            state.Unit = Unit || "";
            state.unitCode = unitCode || "";
            state.Bureau = Bureau || "";
            state.bureauCode = bureauCode || "";
            state.Role = Role || "";
        },
        resetUserDetails: (state) => {
            return initialState;
        }
    },
});

export const { setUserDetails, resetUserDetails } = UserDetails.actions;
export default UserDetails.reducer;
