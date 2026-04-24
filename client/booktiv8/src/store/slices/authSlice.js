import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authApi, getErrorMessage } from "../../helpers/api";

const decodeJwtPayload = (token) => {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return null;

    const normalizedBase64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const paddedBase64 = normalizedBase64.padEnd(
      Math.ceil(normalizedBase64.length / 4) * 4,
      "=",
    );

    return JSON.parse(window.atob(paddedBase64));
  } catch {
    return null;
  }
};

const persistedToken = localStorage.getItem("access_token");

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await authApi.login(payload);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to login"));
    }
  },
);

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await authApi.register(payload);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to register"));
    }
  },
);

export const loginWithGoogle = createAsyncThunk(
  "auth/loginWithGoogle",
  async (googleIdToken, { rejectWithValue }) => {
    try {
      const { data } = await authApi.googleLogin(googleIdToken);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Google login failed"));
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    token: persistedToken,
    user: persistedToken ? decodeJwtPayload(persistedToken) : null,
    loginStatus: "idle",
    registerStatus: "idle",
    googleStatus: "idle",
    error: null,
  },
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      state.error = null;
      localStorage.removeItem("access_token");
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loginStatus = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loginStatus = "succeeded";
        state.token = action.payload.access_token;
        state.user = decodeJwtPayload(action.payload.access_token);
        localStorage.setItem("access_token", action.payload.access_token);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loginStatus = "failed";
        state.error = action.payload;
      })
      .addCase(registerUser.pending, (state) => {
        state.registerStatus = "loading";
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.registerStatus = "succeeded";
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.registerStatus = "failed";
        state.error = action.payload;
      })
      .addCase(loginWithGoogle.pending, (state) => {
        state.googleStatus = "loading";
        state.error = null;
      })
      .addCase(loginWithGoogle.fulfilled, (state, action) => {
        state.googleStatus = "succeeded";
        state.token = action.payload.access_token;
        state.user = decodeJwtPayload(action.payload.access_token);
        localStorage.setItem("access_token", action.payload.access_token);
      })
      .addCase(loginWithGoogle.rejected, (state, action) => {
        state.googleStatus = "failed";
        state.error = action.payload;
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
