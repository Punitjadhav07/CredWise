"use client"

import { ProtectedLayout } from "@/components/layout/protected-layout.jsx"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppSelector } from "@/lib/hooks.js"
import { TrendingUp, CreditCard, AlertTriangle, Calendar } from "lucide-react"

export default function DashboardPage() {
  const { scores, alerts } = useAppSelector((state) => state.credit)
  const { emis } = useAppSelector((state) => state.emi)
  const { disputes } = useAppSelector((state) => state.dispute)

  const latestScores = scores.reduce((acc, score) => {
    if (!acc[score.bureau] || new Date(score.date) > new Date(acc[score.bureau].date)) {
      acc[score.bureau] = score
    }
    return acc
  }, {})

  const upcomingEMIs = emis.filter((emi) => emi.status === "pending").slice(0, 3)
  const openDisputes = disputes.filter((dispute) => dispute.status === "open")

  return (
    <ProtectedLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your credit health</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Latest CIBIL Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{latestScores?.CIBIL?.score || "N/A"}</div>
              <p className="text-xs text-muted-foreground">
                {latestScores?.CIBIL?.date ? `Updated ${new Date(latestScores.CIBIL.date).toLocaleDateString()}` : "No data"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending EMIs</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{upcomingEMIs.length}</div>
              <p className="text-xs text-muted-foreground">
                Total: ₹{upcomingEMIs.reduce((sum, emi) => sum + emi.amount, 0).toLocaleString()}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{alerts.length}</div>
              <p className="text-xs text-muted-foreground">Score change notifications</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open Disputes</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{openDisputes.length}</div>
              <p className="text-xs text-muted-foreground">Pending resolution</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Alerts</CardTitle>
              <CardDescription>Latest credit score notifications</CardDescription>
            </CardHeader>
            <CardContent>
              {alerts.length > 0 ? (
                <div className="space-y-3">
                  {alerts.slice(0, 3).map((alert, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                      <AlertTriangle className="h-4 w-4 text-orange-600 mt-0.5" />
                      <p className="text-sm text-foreground">{alert}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No recent alerts</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming EMIs</CardTitle>
              <CardDescription>Next payments due</CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingEMIs.length > 0 ? (
                <div className="space-y-3">
                  {upcomingEMIs.map((emi) => (
                    <div key={emi.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-foreground">{emi.description}</p>
                        <p className="text-xs text-muted-foreground">Due: {new Date(emi.dueDate).toLocaleDateString()}</p>
                      </div>
                      <div className="text-sm font-semibold text-foreground">₹{emi.amount.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No upcoming EMIs</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedLayout>
  )
}


