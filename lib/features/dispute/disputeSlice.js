import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  disputes: [],
}

const disputeSlice = createSlice({
  name: "dispute",
  initialState,
  reducers: {
    addDispute: (state, action) => {
      const newDispute = {
        ...action.payload,
        id: Date.now().toString(),
        status: "open",
        createdAt: new Date().toISOString(),
      }
      state.disputes.push(newDispute)
    },
    updateDisputeStatus: (state, action) => {
      const dispute = state.disputes.find((d) => d.id === action.payload.id)
      if (dispute) {
        dispute.status = action.payload.status
      }
    },
  },
})

export const { addDispute, updateDisputeStatus } = disputeSlice.actions
export default disputeSlice.reducer


