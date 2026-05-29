import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import myBooksReducer from "./slices/myBooksSlice";
import searchReducer from "./slices/searchSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    myBooks: myBooksReducer,
    search: searchReducer,
  },
});

export default store;
