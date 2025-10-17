import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    uploadedImage: null,
    manualPhoto: false
};

const imageSlice = createSlice({
    name: "image",
    initialState,
    reducers: {
        setUploadedImage: (state, action) => {
            const { image, manual } = action.payload;
            if (image === null || typeof image === 'string') {
                return {
                    ...state,
                    uploadedImage: image,
                    manualPhoto: manual ?? state.manualPhoto
                };
            }
            console.error("Invalid uploadedImage payload: must be a string or null", image);
            return state;
        },
        clearUploadedImage: (state) => {
            return {
                ...state,
                uploadedImage: null,
                manualPhoto: false
            };
        },
        setManualPhotoProcessing: (state, action) => {
            return {
                ...state,
                manualPhoto: action.payload
            };
        }
    },
});

export const { setUploadedImage, clearUploadedImage, setManualPhotoProcessing } = imageSlice.actions;
export default imageSlice.reducer;
