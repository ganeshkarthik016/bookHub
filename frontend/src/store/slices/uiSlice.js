import { createSlice } from "@reduxjs/toolkit";

const SIDEBAR_KEY = "bookhub:sidebar-hidden";

const readSidebarHidden = () => {
    try {
        return localStorage.getItem(SIDEBAR_KEY) === "true";
    } catch {
        return false;
    }
};

const initialState = {
    isSidebarOpen: false,
    isSidebarHidden: readSidebarHidden(),
    listVersion: 0,
    verification: {},
    activeModal: null,
    toast: null,
};

const uiSlice = createSlice({
    name: "ui",
    initialState,
    reducers: {
        toggleSidebar: (state) => {
            state.isSidebarOpen = !state.isSidebarOpen;
        },
        closeSidebar: (state) => {
            state.isSidebarOpen = false;
        },
        setSidebarHidden: (state, action) => {
            state.isSidebarHidden = action.payload;
        },
        // set by signup, read by the verify email page
        setVerification: (state, action) => {
            state.verification = action.payload;
        },
        // pages reload their lists when this changes
        refreshLists: (state) => {
            state.listVersion += 1;
        },
        openModal: (state, action) => {
            state.activeModal = action.payload;
        },
        closeModal: (state) => {
            state.activeModal = null;
        },
        showToast: (state, action) => {
            state.toast = action.payload;
        },
        clearToast: (state) => {
            state.toast = null;
        },
    },
});

export const {
    toggleSidebar,
    closeSidebar,
    setSidebarHidden,
    refreshLists,
    setVerification,
    openModal,
    closeModal,
    showToast,
    clearToast,
} = uiSlice.actions;

export const saveSidebarHidden = (isHidden) => (dispatch) => {
    dispatch(setSidebarHidden(isHidden));
    try {
        localStorage.setItem(SIDEBAR_KEY, String(isHidden));
    } catch {
        // the choice just won't be remembered
    }
};

export default uiSlice.reducer;