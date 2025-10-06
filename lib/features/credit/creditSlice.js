import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  scores: [],
  alerts: [],
  creditUtilization: 0,
  paymentHistory: 0,
  creditMix: 0,
}

const creditSlice = createSlice({
  name: "credit",
  initialState,
  reducers: {
    addCreditScore: (state, action) => {
      const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      const newScore = { ...action.payload, id: uniqueId }
      state.scores.push(newScore)

      const bureauScores = state.scores.filter((s) => s.bureau === newScore.bureau)
      if (bureauScores.length > 1) {
        const previousScore = bureauScores[bureauScores.length - 2].score
        const change = Math.abs(newScore.score - previousScore)
        if (change >= 20) {
          state.alerts.push(
            `Significant ${change >= 0 ? "increase" : "decrease"} in ${newScore.bureau} score: ${change} points`,
          )
        }
      }
    },
    updateCreditInputs: (state, action) => {
      if (action.payload.creditUtilization !== undefined) {
        state.creditUtilization = action.payload.creditUtilization
      }
      if (action.payload.paymentHistory !== undefined) {
        state.paymentHistory = action.payload.paymentHistory
      }
      if (action.payload.creditMix !== undefined) {
        state.creditMix = action.payload.creditMix
      }
    },
    clearAlert: (state, action) => {
      state.alerts.splice(action.payload, 1)
    },
  },
})

export const { addCreditScore, updateCreditInputs, clearAlert } = creditSlice.actions
export default creditSlice.reducer


