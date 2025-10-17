import { createSlice } from "@reduxjs/toolkit";

const loadStateFromLocalStorage = () => {
    try {
        const storedState = localStorage.getItem("pageData");
        return storedState ? JSON.parse(storedState) : { tag: "", url: "", page: "" };
    } catch (error) {
        console.error("Error loading from localStorage:", error);
        return { tag: "", url: "", page: "" };
    }
};
const initialState = loadStateFromLocalStorage();

const pageSlice = createSlice({
    name: "pagemap",
    initialState,
    reducers: {
        setCurrentPage: (state, action) => {
            const newState = {
                tag: action.payload.tag,
                url: action.payload.url,
                page: action.payload.page,
            };
            Object.assign(state, newState);
            localStorage.setItem("pageData", JSON.stringify(newState));
        },
        clearPageData: (state) => {
            Object.assign(state, { tag: "", url: "", page: "" });
            localStorage.removeItem("pageData");
        },
    },
});

export const { setCurrentPage, clearPageData } = pageSlice.actions;
export default pageSlice.reducer;
