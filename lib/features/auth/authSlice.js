import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true
    },
    loginSuccess: (state, action) => {
      state.user = action.payload
      state.isAuthenticated = true
      state.loading = false
    },
    loginFailure: (state) => {
      state.loading = false
    },
    logout: (state) => {
      state.user = null
      state.isAuthenticated = false
    },
    registerStart: (state) => {
      state.loading = true
    },
    registerSuccess: (state, action) => {
      state.user = action.payload
      state.isAuthenticated = true
      state.loading = false
    },
    registerFailure: (state) => {
      state.loading = false
    },
    hydrateFromStorage: (state, action) => {
      const user = action.payload
      if (user) {
        state.user = user
        state.isAuthenticated = true
      } else {
        state.user = null
        state.isAuthenticated = false
      }
    },
  },
})

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  registerStart,
  registerSuccess,
  registerFailure,
  hydrateFromStorage,
} = authSlice.actions

export default authSlice.reducer


