import { configureStore } from "@reduxjs/toolkit";

import postReducer from "../Feature/Posts/PostSlice";
import navReducer from "../Feature/Navigation/navSlice";

export const store = configureStore({
  reducer: {
    posts: postReducer,
    navigation: navReducer,
  },
});
