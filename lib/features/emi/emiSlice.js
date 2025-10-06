import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  emis: [],
}

const emiSlice = createSlice({
  name: "emi",
  initialState,
  reducers: {
    addEMI: (state, action) => {
      const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      const newEMI = { ...action.payload, id: uniqueId, status: "pending" }
      state.emis.push(newEMI)
    },
    updateEMIStatus: (state, action) => {
      const emi = state.emis.find((e) => e.id === action.payload.id)
      if (emi) {
        emi.status = action.payload.status
      }
    },
    deleteEMI: (state, action) => {
      state.emis = state.emis.filter((e) => e.id !== action.payload)
    },
  },
})

export const { addEMI, updateEMIStatus, deleteEMI } = emiSlice.actions
export default emiSlice.reducer


