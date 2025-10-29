import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  emis: [],
}

const persist = (state) => {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("cw_emis", JSON.stringify(state.emis))
    }
  } catch (e) {}
}

const emiSlice = createSlice({
  name: "emi",
  initialState,
  reducers: {
    hydrateFromStorage: (state, action) => {
      const emis = action.payload || []
      state.emis = emis
    },
    addEMI: (state, action) => {
      const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      const newEMI = { ...action.payload, id: uniqueId, status: "pending" }
      state.emis.push(newEMI)
      persist(state)
    },
    updateEMIStatus: (state, action) => {
      const emi = state.emis.find((e) => e.id === action.payload.id)
      if (emi) {
        emi.status = action.payload.status
      }
      persist(state)
    },
    deleteEMI: (state, action) => {
      state.emis = state.emis.filter((e) => e.id !== action.payload)
      persist(state)
    },
  },
})

export const { hydrateFromStorage, addEMI, updateEMIStatus, deleteEMI } = emiSlice.actions
export default emiSlice.reducer


