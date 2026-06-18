import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  value: "Metrological",
};

export const counterslice = createSlice({
  name: "counter",
  initialState,
  reducers: {
    updateString: (state, action) => {
      state.value = action.payload;
    },
  },
});

export const { updateString } = counterslice.actions;

export default counterslice.reducer;
