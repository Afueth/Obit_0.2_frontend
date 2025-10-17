/*
 Created on 03-02-2025
 Project: frontend
 Author: Donis Abraham
*/


import { configureStore } from "@reduxjs/toolkit";
import sidebarReducer from "./sidebarSlice";
import pageReducer from "./pageMapSlice";
import cropReducer from "@/redux_context/cropToggle";
import updateStoryReducer from "./UpdateStory";
import imageReducer from "./imageSlice";
import storyAssignmentsReducer from "./storyAssignmentsSlice";
import userDetailsReducer from "./Userdetails.jsx";

const store = configureStore({
    reducer: {
        sidebar: sidebarReducer,
        pagemap: pageReducer,
        cropToggle: cropReducer,
        UpdateStory: updateStoryReducer,
        image: imageReducer,
        storyAssignments: storyAssignmentsReducer,
        userDetails: userDetailsReducer,

    },
});

export default store;

