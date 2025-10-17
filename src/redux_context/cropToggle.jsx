/*
 Created on 07-02-2025
 Project: frontend
 Author: Donis Abraham
*/


import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    isCrop: false,
};

const CropSlice = createSlice({
    name: "CropToggle",
    initialState,
    reducers: {
        toggleCrop: (state) => {
            state.isCrop = !state.isCrop;
        },
        toggleCropState :(state)=>{
            state.isCrop = false
}
    },
});

export const { toggleCrop,toggleCropState} = CropSlice.actions;
export default CropSlice.reducer;
