"use client"

import { useState } from "react"
import { ProtectedLayout } from "@/components/layout/protected-layout.jsx"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAppSelector, useAppDispatch } from "@/lib/hooks.js"
import { addCreditScore, clearAlert } from "@/lib/features/credit/creditSlice.js"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { TrendingUp, X, AlertTriangle } from "lucide-react"
import { format } from "date-fns"

export default function CreditScorePage() {
  const [selectedCardId, setSelectedCardId] = useState("overall")

  const dispatch = useAppDispatch()
  const { scores, alerts } = useAppSelector((state) => state.credit)
  const { cards, overallUtilization } = useAppSelector((state) => state.cards)

  // Random score generator influenced by utilization
  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
  const randomPick = (arr) => arr[Math.floor(Math.random() * arr.length)]
  const createRandomScore = (utilizationPercent) => {
    const bureaus = ["CIBIL", "Experian", "Equifax"]
    const bureau = randomPick(bureaus)
    let base = 700 + randomInt(-40, 40)
    if (typeof utilizationPercent === "number") {
      if (utilizationPercent > 80) base -= 80
      else if (utilizationPercent > 60) base -= 50
      else if (utilizationPercent > 40) base -= 25
      else if (utilizationPercent < 10) base += 20
    }
    const val = Math.min(850, Math.max(300, base))
    return { bureau, score: val, date: new Date().toISOString().split("T")[0] }
  }

  const handleFetchScore = () => {
    if (selectedCardId === "overall") {
      const count = randomInt(2, 3)
      for (let i = 0; i < count; i++) dispatch(addCreditScore(createRandomScore(overallUtilization)))
    } else {
      const card = cards.find((c) => c.id === selectedCardId)
      if (!card) return
      const util = card.creditLimit > 0 ? (card.currentBalance / card.creditLimit) * 100 : 0
      dispatch(addCreditScore(createRandomScore(util)))
    }
  }

  const chartData = [...scores]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((s) => ({ date: format(new Date(s.date), "MMM dd"), [s.bureau]: s.score, fullDate: s.date }))

  const mergedData = chartData.reduce((acc, curr) => {
    const existing = acc.find((item) => item.date === curr.date)
    if (existing) {
      Object.assign(existing, curr)
    } else {
      acc.push(curr)
    }
    return acc
  }, [])

  const latestScores = scores.reduce((acc, s) => {
    if (!acc[s.bureau] || new Date(s.date) > new Date(acc[s.bureau].date)) {
      acc[s.bureau] = s
    }
    return acc
  }, {})

  const getScoreColor = (val) => {
    if (val >= 750) return "text-green-600"
    if (val >= 650) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreLabel = (val) => {
    if (val >= 750) return "Excellent"
    if (val >= 700) return "Good"
    if (val >= 650) return "Fair"
    return "Poor"
  }

  return (
    <ProtectedLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Credit Score Tracker</h1>
            <p className="text-muted-foreground">Monitor your credit scores across different bureaus</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-56">
              <Label className="sr-only">Source</Label>
              <Select value={selectedCardId} onValueChange={(v) => setSelectedCardId(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="overall">Overall (All Cards)</SelectItem>
                  {cards.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.cardName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleFetchScore} className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4" />
              <span>Fetch Score</span>
            </Button>
          </div>
        </div>

        {alerts.length > 0 && (
          <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-orange-800 dark:text-orange-200">
                <AlertTriangle className="h-5 w-5" />
                <span>Score Alerts</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {alerts.map((alert, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-white dark:bg-orange-900/20 rounded-lg">
                    <p className="text-sm text-orange-800 dark:text-orange-200">{alert}</p>
                    <Button variant="ghost" size="sm" onClick={() => dispatch(clearAlert(index))} className="text-orange-600 hover:text-orange-800">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {["CIBIL", "Experian", "Equifax"].map((bureauName) => {
            const s = latestScores[bureauName]
            return (
              <Card key={bureauName}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{bureauName}</CardTitle>
                  <CardDescription>Latest credit score</CardDescription>
                </CardHeader>
                <CardContent>
                  {s ? (
                    <div className="space-y-2">
                      <div className={`text-3xl font-bold ${getScoreColor(s.score)}`}>{s.score}</div>
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-medium ${getScoreColor(s.score)}`}>{getScoreLabel(s.score)}</span>
                        <span className="text-xs text-muted-foreground">{format(new Date(s.date), "MMM dd, yyyy")}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-sm text-muted-foreground">No data available</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Score Trends</span>
            </CardTitle>
            <CardDescription>Track your credit score changes over time</CardDescription>
          </CardHeader>
          <CardContent>
            {mergedData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mergedData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[300, 850]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="CIBIL" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={{ r: 4 }} connectNulls={false} />
                    <Line type="monotone" dataKey="Experian" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={{ r: 4 }} connectNulls={false} />
                    <Line type="monotone" dataKey="Equifax" stroke="hsl(var(--chart-3))" strokeWidth={2} dot={{ r: 4 }} connectNulls={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center">
                <p className="text-muted-foreground">No score data to display</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Manual add form removed; fetching is handled via button above */}
      </div>
    </ProtectedLayout>
  )
}


