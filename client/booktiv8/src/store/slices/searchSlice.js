import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getErrorMessage, searchApi } from "../../helpers/api";

export const searchBooksByTitle = createAsyncThunk(
  "search/searchBooksByTitle",
  async ({ q, page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const { data } = await searchApi.searchByTitle({ q, page, limit });
      return { ...data, q, limit };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Search failed"));
    }
  },
);

const searchSlice = createSlice({
  name: "search",
  initialState: {
    query: "",
    limit: 10,
    page: 1,
    totalPages: 1,
    totalBooks: 0,
    books: [],
    status: "idle",
    error: null,
  },
  reducers: {
    clearSearch(state) {
      state.query = "";
      state.page = 1;
      state.totalPages = 1;
      state.totalBooks = 0;
      state.books = [];
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchBooksByTitle.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(searchBooksByTitle.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.query = action.payload.q;
        state.limit = action.payload.limit;
        state.page = action.payload.page;
        state.totalPages = action.payload.totalPages;
        state.totalBooks = action.payload.totalBooks;
        state.books = action.payload.books;
      })
      .addCase(searchBooksByTitle.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { clearSearch } = searchSlice.actions;

export default searchSlice.reducer;
