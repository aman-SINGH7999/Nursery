import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface IUser {
  id: number;
  name: string;
  mobile?: string;
  email?: string;
  role?: "admin" | "seller" | "customer" | "delivery" | "master_admin" | string;
  status?: string;
  profile_pic?: string;
}

interface AuthState {
  user: IUser | null;
  isLogin: boolean;
  authChecked: boolean;
}

const initialState: AuthState = {
  user: null,
  isLogin: false,
  authChecked: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (
      state,
      action: PayloadAction<{ user: IUser; isLogin: boolean }>
    ) => {
      state.user = action.payload.user;
      state.isLogin = action.payload.isLogin;
      state.authChecked = true;
    },

    authCheckComplete: (state) => {
      state.authChecked = true;
    },

    logout: (state) => {
      state.user = null;
      state.isLogin = false;
      state.authChecked = true;
    },
  },
});

export const { loginSuccess, authCheckComplete, logout } = authSlice.actions;
export default authSlice.reducer;
