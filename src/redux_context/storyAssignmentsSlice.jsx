// src/redux_context/storyAssignmentsSlice.js
import { createSlice } from "@reduxjs/toolkit";

const storyAssignmentsSlice = createSlice({
    name: "storyAssignments",
    initialState: {
        assignments: {}, // Store assignments as { storyId: { unit: { edition: position } } }
    },
    reducers: {
        setAssignments: (state, action) => {
            const { storyId, assignments } = action.payload; // `assignments` is an object of { unit: { edition: position } }
            state.assignments[storyId] = { ...state.assignments[storyId], ...assignments };
        },
        clearAssignments: (state, action) => {
            const { storyId, unit } = action.payload;
            if (state.assignments[storyId]) {
                if (unit) {
                    delete state.assignments[storyId][unit];
                } else {
                    delete state.assignments[storyId];
                }
            }
        },
        clearAllAssignments: (state) => {
            state.assignments = {};
        },
    },
});

export const { setAssignments, clearAssignments, clearAllAssignments } = storyAssignmentsSlice.actions;
export default storyAssignmentsSlice.reducer;