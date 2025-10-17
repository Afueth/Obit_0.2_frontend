/*
 Created on 07-02-2025
 Project: frontend
 Author: Donis Abraham
*/

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    storyID: "", // Keep for backward compatibility, but we'll add full story data
    storyData: null, // New field to store the full story object or key fields
};

const UpdateStory = createSlice({
    name: "UpdateStoryDetails",
    initialState,
    reducers: {
        setUpdateStoryID: (state, action) => {
            state.storyID = action.payload.story_id || ""; 
            state.storyData = action.payload; 
        },
    },
});

export const { setUpdateStoryID } = UpdateStory.actions;
export default UpdateStory.reducer;