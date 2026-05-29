import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getErrorMessage, myBooksApi } from "../../helpers/api";

export const fetchMyBooks = createAsyncThunk(
  "myBooks/fetchMyBooks",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await myBooksApi.getAll();
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to load your books"));
    }
  },
);

export const fetchMyBookById = createAsyncThunk(
  "myBooks/fetchMyBookById",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await myBooksApi.getById(id);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to load book details"));
    }
  },
);

export const addBookToMyList = createAsyncThunk(
  "myBooks/addBookToMyList",
  async (bookId, { rejectWithValue }) => {
    try {
      const { data } = await myBooksApi.addByBookId(bookId);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to add book"));
    }
  },
);

export const toggleMyBookStatus = createAsyncThunk(
  "myBooks/toggleMyBookStatus",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await myBooksApi.toggleStatus(id);
      return { id, ...data };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to update status"));
    }
  },
);

export const updateMyBookNotes = createAsyncThunk(
  "myBooks/updateMyBookNotes",
  async ({ id, notes }, { rejectWithValue }) => {
    try {
      const { data } = await myBooksApi.updateNotes(id, notes);
      return { id, notes, ...data };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to save notes"));
    }
  },
);

export const deleteMyBook = createAsyncThunk(
  "myBooks/deleteMyBook",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await myBooksApi.delete(id);
      return { id, ...data };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to remove book"));
    }
  },
);

export const generateMyBookSummary = createAsyncThunk(
  "myBooks/generateMyBookSummary",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await myBooksApi.generateSummary(id);
      return data.summary;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to generate summary"));
    }
  },
);

const myBooksSlice = createSlice({
  name: "myBooks",
  initialState: {
    items: [],
    listStatus: "idle",
    listError: null,
    currentBook: null,
    detailStatus: "idle",
    detailError: null,
    mutationStatus: "idle",
    mutationError: null,
    actionMessage: null,
    summary: "",
    summaryStatus: "idle",
    summaryError: null,
  },
  reducers: {
    clearMyBookMessages(state) {
      state.mutationError = null;
      state.actionMessage = null;
    },
    clearSummary(state) {
      state.summary = "";
      state.summaryError = null;
      state.summaryStatus = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyBooks.pending, (state) => {
        state.listStatus = "loading";
        state.listError = null;
      })
      .addCase(fetchMyBooks.fulfilled, (state, action) => {
        state.listStatus = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchMyBooks.rejected, (state, action) => {
        state.listStatus = "failed";
        state.listError = action.payload;
      })
      .addCase(fetchMyBookById.pending, (state) => {
        state.detailStatus = "loading";
        state.detailError = null;
      })
      .addCase(fetchMyBookById.fulfilled, (state, action) => {
        state.detailStatus = "succeeded";
        state.currentBook = action.payload;
      })
      .addCase(fetchMyBookById.rejected, (state, action) => {
        state.detailStatus = "failed";
        state.detailError = action.payload;
      })
      .addCase(addBookToMyList.pending, (state) => {
        state.mutationStatus = "loading";
        state.mutationError = null;
        state.actionMessage = null;
      })
      .addCase(addBookToMyList.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        state.actionMessage = action.payload.message;
      })
      .addCase(addBookToMyList.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.mutationError = action.payload;
      })
      .addCase(toggleMyBookStatus.pending, (state) => {
        state.mutationStatus = "loading";
        state.mutationError = null;
        state.actionMessage = null;
      })
      .addCase(toggleMyBookStatus.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        state.actionMessage = action.payload.message;

        const targetBook = state.items.find((book) => book.id === Number(action.payload.id));
        if (targetBook) {
          targetBook.isReading = !targetBook.isReading;
        }

        if (state.currentBook && state.currentBook.id === Number(action.payload.id)) {
          state.currentBook.isReading = !state.currentBook.isReading;
        }
      })
      .addCase(toggleMyBookStatus.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.mutationError = action.payload;
      })
      .addCase(updateMyBookNotes.pending, (state) => {
        state.mutationStatus = "loading";
        state.mutationError = null;
        state.actionMessage = null;
      })
      .addCase(updateMyBookNotes.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        state.actionMessage = action.payload.message;

        const targetBook = state.items.find((book) => book.id === Number(action.payload.id));
        if (targetBook) {
          targetBook.notes = action.payload.notes;
        }

        if (state.currentBook && state.currentBook.id === Number(action.payload.id)) {
          state.currentBook.notes = action.payload.notes;
        }
      })
      .addCase(updateMyBookNotes.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.mutationError = action.payload;
      })
      .addCase(deleteMyBook.pending, (state) => {
        state.mutationStatus = "loading";
        state.mutationError = null;
        state.actionMessage = null;
      })
      .addCase(deleteMyBook.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        state.actionMessage = action.payload.message;
        state.items = state.items.filter((book) => book.id !== Number(action.payload.id));

        if (state.currentBook && state.currentBook.id === Number(action.payload.id)) {
          state.currentBook = null;
        }
      })
      .addCase(deleteMyBook.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.mutationError = action.payload;
      })
      .addCase(generateMyBookSummary.pending, (state) => {
        state.summaryStatus = "loading";
        state.summaryError = null;
      })
      .addCase(generateMyBookSummary.fulfilled, (state, action) => {
        state.summaryStatus = "succeeded";
        state.summary = action.payload;
      })
      .addCase(generateMyBookSummary.rejected, (state, action) => {
        state.summaryStatus = "failed";
        state.summaryError = action.payload;
      });
  },
});

export const { clearMyBookMessages, clearSummary } = myBooksSlice.actions;

export default myBooksSlice.reducer;
