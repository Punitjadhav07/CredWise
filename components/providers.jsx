"use client"

import { useEffect } from "react"
import { Provider } from "react-redux"
import { store } from "@/lib/store.js"
import { hydrateFromStorage } from "@/lib/features/auth/authSlice.js"

export function Providers({ children }) {
  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem("cw_user") : null
      const user = raw ? JSON.parse(raw) : null
      store.dispatch(hydrateFromStorage(user))
    } catch (e) {
      // ignore hydration errors
    }
  }, [])

  return <Provider store={store}>{children}</Provider>
}


