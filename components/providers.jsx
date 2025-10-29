"use client"

import { useEffect } from "react"
import { Provider } from "react-redux"
import { store } from "@/lib/store.js"
import { hydrateFromStorage as hydrateAuth } from "@/lib/features/auth/authSlice.js"
import { hydrateFromStorage as hydrateCards } from "@/lib/features/cards/cardsSlice.js"
import { hydrateFromStorage as hydrateEmi } from "@/lib/features/emi/emiSlice.js"
import { hydrateFromStorage as hydrateDispute } from "@/lib/features/dispute/disputeSlice.js"
import { hydrateFromStorage as hydrateCredit } from "@/lib/features/credit/creditSlice.js"

export function Providers({ children }) {
  useEffect(() => {
    try {
      // Hydrate auth
      const user = typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("cw_user") || "null") : null
      store.dispatch(hydrateAuth(user))

      // Hydrate cards
      const cards = typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("cw_cards") || "[]") : []
      store.dispatch(hydrateCards(cards))

      // Hydrate EMIs
      const emis = typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("cw_emis") || "[]") : []
      store.dispatch(hydrateEmi(emis))

      // Hydrate disputes
      const disputes = typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("cw_disputes") || "[]") : []
      store.dispatch(hydrateDispute(disputes))

      // Hydrate credit
      const credit = typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("cw_credit") || "null") : null
      store.dispatch(hydrateCredit(credit))
    } catch (e) {
      console.error("Hydration error:", e)
    }
  }, [])

  return <Provider store={store}>{children}</Provider>
}


