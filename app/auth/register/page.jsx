"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppDispatch, useAppSelector } from "@/lib/hooks.js"
import { registerStart, registerSuccess, registerFailure } from "@/lib/features/auth/authSlice.js"
import { TrendingUp } from "lucide-react"

export default function RegisterPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")

  const dispatch = useAppDispatch()
  const { loading } = useAppSelector((state) => state.auth)
  const router = useRouter()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError("")

    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }

    dispatch(registerStart())

    setTimeout(() => {
      try {
        const newUser = { id: Date.now().toString(), email, name, password }
        const raw = typeof window !== "undefined" ? window.localStorage.getItem("cw_registered_users") : null
        const users = raw ? JSON.parse(raw) : []
        if (users.some((u) => u.email === email)) {
          dispatch(registerFailure())
          setError("Email already registered")
          return
        }
        users.push(newUser)
        if (typeof window !== "undefined") {
          window.localStorage.setItem("cw_registered_users", JSON.stringify(users))
          const { password: _pw, ...safeUser } = newUser
          window.localStorage.setItem("cw_user", JSON.stringify(safeUser))
        }
        const { password: _pw2, ...safeUser2 } = newUser
        dispatch(registerSuccess(safeUser2))
        router.push("/dashboard")
      } catch (e) {
        dispatch(registerFailure())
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
          <CardTitle className="text-2xl font-bold">Join CredWise</CardTitle>
          <CardDescription>Create your account to start monitoring your credit</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" type="text" placeholder="Enter your full name" value={name} onChange={(e) => setName(e.target.value)} disabled={loading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input id="confirmPassword" type="password" placeholder="Confirm your password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} disabled={loading} />
            </div>
            {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">{error}</div>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account? <Link href="/auth/login" className="text-primary hover:underline">Sign in</Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


