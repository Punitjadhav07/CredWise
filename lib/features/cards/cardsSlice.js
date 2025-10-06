import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  cards: [],
  totalCreditLimit: 0,
  totalCurrentBalance: 0,
  overallUtilization: 0,
}

const recalc = (state) => {
  state.totalCreditLimit = state.cards.reduce((sum, c) => sum + (c.creditLimit || 0), 0)
  state.totalCurrentBalance = state.cards.reduce((sum, c) => sum + (c.currentBalance || 0), 0)
  state.overallUtilization = state.totalCreditLimit > 0 ? (state.totalCurrentBalance / state.totalCreditLimit) * 100 : 0
}

const persist = (state) => {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("cw_cards", JSON.stringify(state.cards))
    }
  } catch (e) {}
}

const cardsSlice = createSlice({
  name: "cards",
  initialState,
  reducers: {
    hydrateFromStorage: (state, action) => {
      const cards = action.payload || []
      state.cards = cards
      recalc(state)
    },
    addCard: (state, action) => {
      const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      const newCard = { ...action.payload, id: uniqueId, status: action.payload.status || "Active" }
      state.cards.push(newCard)
      recalc(state)
      persist(state)
    },
    updateCard: (state, action) => {
      const idx = state.cards.findIndex((c) => c.id === action.payload.id)
      if (idx !== -1) {
        state.cards[idx] = { ...state.cards[idx], ...action.payload.updates }
        recalc(state)
        persist(state)
      }
    },
    deleteCard: (state, action) => {
      state.cards = state.cards.filter((c) => c.id !== action.payload)
      recalc(state)
      persist(state)
    },
    makePayment: (state, action) => {
      const card = state.cards.find((c) => c.id === action.payload.cardId)
      if (card) {
        card.currentBalance = Math.max(0, (card.currentBalance || 0) - action.payload.amount)
        card.lastPaymentDate = new Date().toISOString().split("T")[0]
        card.lastPaymentAmount = action.payload.amount
        recalc(state)
        persist(state)
      }
    },
    recalculateTotals: (state) => {
      recalc(state)
      persist(state)
    },
  },
})

export const { hydrateFromStorage, addCard, updateCard, deleteCard, makePayment, recalculateTotals } = cardsSlice.actions
export default cardsSlice.reducer


