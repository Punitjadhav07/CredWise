import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  disputes: [],
}

const persist = (state) => {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("cw_disputes", JSON.stringify(state.disputes))
    }
  } catch (e) {}
}

const disputeSlice = createSlice({
  name: "dispute",
  initialState,
  reducers: {
    hydrateFromStorage: (state, action) => {
      const disputes = action.payload || []
      state.disputes = disputes
    },
    addDispute: (state, action) => {
      const newDispute = {
        ...action.payload,
        id: Date.now().toString(),
        status: "open",
        createdAt: new Date().toISOString(),
      }
      state.disputes.push(newDispute)
      persist(state)
    },
    updateDisputeStatus: (state, action) => {
      const dispute = state.disputes.find((d) => d.id === action.payload.id)
      if (dispute) {
        dispute.status = action.payload.status
      }
      persist(state)
    },
  },
})

export const { hydrateFromStorage, addDispute, updateDisputeStatus } = disputeSlice.actions
export default disputeSlice.reducer


