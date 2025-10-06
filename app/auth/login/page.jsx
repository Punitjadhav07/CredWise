"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppDispatch, useAppSelector } from "@/lib/hooks.js"
import { loginStart, loginSuccess, loginFailure } from "@/lib/features/auth/authSlice.js"
import { TrendingUp } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const dispatch = useAppDispatch()
  const { loading } = useAppSelector((state) => state.auth)
  const router = useRouter()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError("")

    if (!email || !password) {
      setError("Please fill in all fields")
      return
    }

    dispatch(loginStart())

    setTimeout(() => {
      try {
        const raw = typeof window !== "undefined" ? window.localStorage.getItem("cw_registered_users") : null
        const users = raw ? JSON.parse(raw) : []
        const match = users.find((u) => u.email === email && u.password === password)
        if (match) {
          const { password: _pw, ...safeUser } = match
          if (typeof window !== "undefined") {
            window.localStorage.setItem("cw_user", JSON.stringify(safeUser))
          }
          dispatch(loginSuccess(safeUser))
          router.push("/dashboard")
        } else {
          dispatch(loginFailure())
          setError("Invalid email or password")
        }
      } catch (e) {
        dispatch(loginFailure())
        setError("Something went wrong. Please try again.")
      }
    }, 300)
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <TrendingUp className="h-7 w-7 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Welcome to CredWise</CardTitle>
          <CardDescription>Sign in to monitor your credit health</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} />
            </div>
            {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">{error}</div>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              {"Don't have an account? "}
              <Link href="/auth/register" className="text-primary hover:underline">
                Sign up
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


