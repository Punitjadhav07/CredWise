import { configureStore } from "@reduxjs/toolkit"
import authReducer from "./features/auth/authSlice.js"
import creditReducer from "./features/credit/creditSlice.js"
import emiReducer from "./features/emi/emiSlice.js"
import disputeReducer from "./features/dispute/disputeSlice.js"
import cardsReducer from "./features/cards/cardsSlice.js"

export const store = configureStore({
  reducer: {
    auth: authReducer,
    credit: creditReducer,
    emi: emiReducer,
    dispute: disputeReducer,
    cards: cardsReducer,
  },
})


