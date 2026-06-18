import { createSlice } from "@reduxjs/toolkit";

const initialState = [
  {
    id: "1",
    title: "learining redux toolkit ",
    content: "we will heare good things",
  },
  {
    id: "2",
    title: "understanding the basics to redux ",
    content: "good things loading still",
  },
];

const postSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {},
});

export const selectAllPosts = (state) => state.posts;
export default postSlice.reducer;
