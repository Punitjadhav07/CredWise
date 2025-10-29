import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  scores: [],
  alerts: [],
  creditUtilization: 0,
  paymentHistory: 0,
  creditMix: 0,
}

const persist = (state) => {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("cw_credit", JSON.stringify({
        scores: state.scores,
        alerts: state.alerts,
        creditUtilization: state.creditUtilization,
        paymentHistory: state.paymentHistory,
        creditMix: state.creditMix,
      }))
    }
  } catch (e) {}
}

const creditSlice = createSlice({
  name: "credit",
  initialState,
  reducers: {
    hydrateFromStorage: (state, action) => {
      if (action.payload) {
        state.scores = action.payload.scores || []
        state.alerts = action.payload.alerts || []
        state.creditUtilization = action.payload.creditUtilization || 0
        state.paymentHistory = action.payload.paymentHistory || 0
        state.creditMix = action.payload.creditMix || 0
      }
    },
    addCreditScore: (state, action) => {
      const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      const newScore = { ...action.payload, id: uniqueId }
      state.scores.push(newScore)

      const bureauScores = state.scores.filter((s) => s.bureau === newScore.bureau)
      if (bureauScores.length > 1) {
        const previousScore = bureauScores[bureauScores.length - 2].score
        const change = newScore.score - previousScore
        const absChange = Math.abs(change)
        if (absChange >= 20) {
          state.alerts.push(
            `Significant ${change >= 0 ? "increase" : "decrease"} in ${newScore.bureau} score: ${absChange} points`,
          )
        }
      }
      persist(state)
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
      persist(state)
    },
    clearAlert: (state, action) => {
      state.alerts.splice(action.payload, 1)
      persist(state)
    },
  },
})

export const { hydrateFromStorage, addCreditScore, updateCreditInputs, clearAlert } = creditSlice.actions
export default creditSlice.reducer


