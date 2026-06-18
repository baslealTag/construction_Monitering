import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  activeComponent: "Dashboard",
};

export const navSlice = createSlice({
  name: "navigation",
  initialState,
  reducers: {
    setActiveComponent: (state, action) => {
      state.activeComponent = action.payload;
    },
  },
});

export const { setActiveComponent } = navSlice.actions;

export default navSlice.reducer;
