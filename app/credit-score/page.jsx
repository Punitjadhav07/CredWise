"use client"

import { useState } from "react"
import { ProtectedLayout } from "@/components/layout/protected-layout.jsx"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAppSelector, useAppDispatch } from "@/lib/hooks.js"
import { addCreditScore, clearAlert } from "@/lib/features/credit/creditSlice.js"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell } from "recharts"
import { TrendingUp, X, AlertTriangle, TrendingDown, Minus, Activity, Target, Award, CreditCard, Percent, DollarSign } from "lucide-react"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"

export default function CreditScorePage() {
  const [selectedCardId, setSelectedCardId] = useState("overall")

  const dispatch = useAppDispatch()
  const { scores, alerts } = useAppSelector((state) => state.credit)
  const { cards, overallUtilization } = useAppSelector((state) => state.cards)

  // Calculate credit score based on actual card data
  const calculateCreditScore = (bureau) => {
    if (cards.length === 0) return null

    let score = 850 // Start with perfect score

    // Calculate total credit limit
    const totalCreditLimit = cards.reduce((sum, card) => sum + (card.creditLimit || 0), 0)

    // Factor 1: Credit Utilization (30% weight) - Most important
    const utilization = overallUtilization
    if (utilization > 90) score -= 150
    else if (utilization > 70) score -= 100
    else if (utilization > 50) score -= 60
    else if (utilization > 30) score -= 30
    else if (utilization < 10) score += 0 // Already at max

    // Factor 2: Number of Credit Cards (10% weight)
    const cardCount = cards.length
    if (cardCount === 0) score -= 100
    else if (cardCount === 1) score -= 30
    else if (cardCount >= 2 && cardCount <= 4) score += 0 // Optimal
    else if (cardCount > 4) score -= 20 // Too many cards

    // Factor 3: Total Credit Limit (10% weight)
    if (totalCreditLimit < 50000) score -= 40
    else if (totalCreditLimit < 100000) score -= 20
    else if (totalCreditLimit >= 200000) score += 10

    // Factor 4: Payment Behavior (25% weight) - Check if balances are high
    const highBalanceCards = cards.filter(c => {
      const util = c.creditLimit > 0 ? (c.currentBalance / c.creditLimit) * 100 : 0
      return util > 80
    }).length
    score -= highBalanceCards * 40

    // Factor 5: Credit Mix (10% weight) - Different card types
    const uniqueCardTypes = new Set(cards.map(c => c.cardType)).size
    if (uniqueCardTypes >= 3) score += 20
    else if (uniqueCardTypes === 2) score += 10

    // Factor 6: Account Age (15% weight) - Check issue dates
    const today = new Date()
    const avgAge = cards.reduce((sum, card) => {
      const issueDate = new Date(card.issueDate)
      const ageInMonths = (today - issueDate) / (1000 * 60 * 60 * 24 * 30)
      return sum + ageInMonths
    }, 0) / cards.length

    if (avgAge < 6) score -= 50
    else if (avgAge < 12) score -= 30
    else if (avgAge >= 24) score += 20

    // Add slight variation per bureau (±5 points)
    const bureauVariation = {
      'CIBIL': 0,
      'Experian': -5,
      'Equifax': 5
    }
    score += bureauVariation[bureau] || 0

    // Ensure score is within valid range
    score = Math.min(850, Math.max(300, Math.round(score)))

    return { bureau, score, date: new Date().toISOString().split("T")[0] }
  }

  const handleFetchScore = () => {
    // Validate that cards exist
    if (cards.length === 0) {
      alert("Please add at least one credit card before fetching scores")
      return
    }

    if (selectedCardId === "overall") {
      // Generate scores for all three bureaus based on overall card data
      const bureaus = ["CIBIL", "Experian", "Equifax"]
      bureaus.forEach(bureau => {
        const scoreData = calculateCreditScore(bureau)
        if (scoreData) {
          dispatch(addCreditScore(scoreData))
        }
      })
    } else {
      // For individual card, still use overall calculation but show it's from that card
      const card = cards.find((c) => c.id === selectedCardId)
      if (!card) return

      // Generate score for one random bureau
      const bureaus = ["CIBIL", "Experian", "Equifax"]
      const bureau = bureaus[Math.floor(Math.random() * bureaus.length)]
      const scoreData = calculateCreditScore(bureau)
      if (scoreData) {
        dispatch(addCreditScore(scoreData))
      }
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

  // Calculate score trends and insights
  const calculateTrends = () => {
    const trends = {}
    const bureaus = ["CIBIL", "Experian", "Equifax"]

    bureaus.forEach(bureau => {
      const bureauScores = scores.filter(s => s.bureau === bureau).sort((a, b) => new Date(a.date) - new Date(b.date))
      if (bureauScores.length >= 2) {
        const latest = bureauScores[bureauScores.length - 1].score
        const previous = bureauScores[bureauScores.length - 2].score
        const change = latest - previous
        const percentChange = ((change / previous) * 100).toFixed(1)
        trends[bureau] = { change, percentChange, direction: change > 0 ? 'up' : change < 0 ? 'down' : 'stable' }
      }
    })
    return trends
  }

  const trends = calculateTrends()

  // Calculate average score
  const averageScore = scores.length > 0
    ? Math.round(scores.reduce((sum, s) => sum + s.score, 0) / scores.length)
    : 0

  // Get score distribution for bar chart
  const scoreDistribution = [
    { range: "300-549", label: "Poor", count: scores.filter(s => s.score >= 300 && s.score < 550).length, color: "#ef4444" },
    { range: "550-649", label: "Fair", count: scores.filter(s => s.score >= 550 && s.score < 650).length, color: "#f59e0b" },
    { range: "650-749", label: "Good", count: scores.filter(s => s.score >= 650 && s.score < 750).length, color: "#eab308" },
    { range: "750-850", label: "Excellent", count: scores.filter(s => s.score >= 750).length, color: "#22c55e" },
  ]

  // Card analytics data for pie chart
  const cardUtilizationData = cards.map(card => ({
    name: `${card.bankName} ${card.cardNumber}`,
    value: card.currentBalance,
    utilization: card.creditLimit > 0 ? ((card.currentBalance / card.creditLimit) * 100).toFixed(1) : 0,
  }))

  // Credit limit distribution for pie chart
  const creditLimitData = cards.map(card => ({
    name: `${card.bankName} ${card.cardNumber}`,
    value: card.creditLimit,
  }))

  // Utilization by card type for bar chart
  const utilizationByType = cards.reduce((acc, card) => {
    const util = card.creditLimit > 0 ? (card.currentBalance / card.creditLimit) * 100 : 0
    if (!acc[card.cardType]) {
      acc[card.cardType] = { type: card.cardType, totalUtil: 0, count: 0 }
    }
    acc[card.cardType].totalUtil += util
    acc[card.cardType].count += 1
    return acc
  }, {})

  const utilizationByTypeData = Object.values(utilizationByType).map(item => ({
    type: item.type,
    avgUtilization: (item.totalUtil / item.count).toFixed(1),
  }))

  // Colors for pie charts
  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#6366f1']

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

        {/* Score Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {["CIBIL", "Experian", "Equifax"].map((bureauName) => {
            const s = latestScores[bureauName]
            const trend = trends[bureauName]
            return (
              <Card key={bureauName} className="relative overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{bureauName}</CardTitle>
                    {trend && (
                      <div className={`flex items-center gap-1 text-xs font-medium ${
                        trend.direction === 'up' ? 'text-green-600' :
                        trend.direction === 'down' ? 'text-red-600' :
                        'text-gray-600'
                      }`}>
                        {trend.direction === 'up' && <TrendingUp className="h-3 w-3" />}
                        {trend.direction === 'down' && <TrendingDown className="h-3 w-3" />}
                        {trend.direction === 'stable' && <Minus className="h-3 w-3" />}
                        {trend.change > 0 ? '+' : ''}{trend.change}
                      </div>
                    )}
                  </div>
                  <CardDescription>Latest credit score</CardDescription>
                </CardHeader>
                <CardContent>
                  {s ? (
                    <div className="space-y-3">
                      <div className={`text-4xl font-bold ${getScoreColor(s.score)}`}>{s.score}</div>
                      <div className="flex items-center justify-between">
                        <Badge variant={s.score >= 750 ? "default" : s.score >= 650 ? "secondary" : "destructive"}>
                          {getScoreLabel(s.score)}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{format(new Date(s.date), "MMM dd")}</span>
                      </div>
                      {/* Progress bar */}
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            s.score >= 750 ? 'bg-green-500' :
                            s.score >= 650 ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${((s.score - 300) / 550) * 100}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-sm text-muted-foreground">No data available</p>
                      <p className="text-xs text-muted-foreground mt-1">Fetch score to see data</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}

          {/* Average Score Card */}
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Average</CardTitle>
                <Activity className="h-5 w-5 text-primary" />
              </div>
              <CardDescription>Across all bureaus</CardDescription>
            </CardHeader>
            <CardContent>
              {scores.length > 0 ? (
                <div className="space-y-3">
                  <div className={`text-4xl font-bold ${getScoreColor(averageScore)}`}>{averageScore}</div>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{scores.length} scores tracked</Badge>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-primary transition-all"
                      style={{ width: `${((averageScore - 300) / 550) * 100}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground">No data available</p>
                  <p className="text-xs text-muted-foreground mt-1">Fetch score to see data</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Score Trends Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Score Trends Over Time</span>
              </CardTitle>
              <CardDescription>Track your credit score changes across all bureaus</CardDescription>
            </CardHeader>
            <CardContent>
              {mergedData.length > 0 ? (
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mergedData}>
                      <defs>
                        <linearGradient id="colorCIBIL" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorExperian" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorEquifax" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        tickMargin={10}
                      />
                      <YAxis
                        domain={[300, 850]}
                        tick={{ fontSize: 12 }}
                        tickMargin={10}
                        ticks={[300, 400, 500, 600, 700, 800, 850]}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--background))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend
                        wrapperStyle={{ paddingTop: '20px' }}
                        iconType="circle"
                      />
                      <Area
                        type="monotone"
                        dataKey="CIBIL"
                        stroke="hsl(var(--chart-1))"
                        strokeWidth={3}
                        fill="url(#colorCIBIL)"
                        dot={{ r: 5, strokeWidth: 2 }}
                        activeDot={{ r: 7 }}
                        connectNulls={false}
                      />
                      <Area
                        type="monotone"
                        dataKey="Experian"
                        stroke="hsl(var(--chart-2))"
                        strokeWidth={3}
                        fill="url(#colorExperian)"
                        dot={{ r: 5, strokeWidth: 2 }}
                        activeDot={{ r: 7 }}
                        connectNulls={false}
                      />
                      <Area
                        type="monotone"
                        dataKey="Equifax"
                        stroke="hsl(var(--chart-3))"
                        strokeWidth={3}
                        fill="url(#colorEquifax)"
                        dot={{ r: 5, strokeWidth: 2 }}
                        activeDot={{ r: 7 }}
                        connectNulls={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-96 flex flex-col items-center justify-center">
                  <Target className="h-16 w-16 text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground font-medium">No score data to display</p>
                  <p className="text-sm text-muted-foreground mt-1">Click "Fetch Score" to start tracking</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Score Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="h-5 w-5" />
                <span>Score Distribution</span>
              </CardTitle>
              <CardDescription>Breakdown by score range</CardDescription>
            </CardHeader>
            <CardContent>
              {scores.length > 0 ? (
                <div className="space-y-4">
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={scoreDistribution} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis type="number" tick={{ fontSize: 12 }} />
                        <YAxis dataKey="label" type="category" tick={{ fontSize: 12 }} width={80} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                          {scoreDistribution.map((entry, index) => (
                            <Bar key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2">
                    {scoreDistribution.map((item) => (
                      <div key={item.range} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-muted-foreground">{item.range}</span>
                        </div>
                        <span className="font-medium">{item.count} scores</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-64 flex flex-col items-center justify-center">
                  <Activity className="h-12 w-12 text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">No distribution data</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Card Analytics Section */}
        {cards.length > 0 && (
          <>
            <div className="pt-4">
              <h2 className="text-2xl font-bold text-foreground mb-2">Card Analytics</h2>
              <p className="text-muted-foreground mb-6">Detailed breakdown of your credit card usage</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Current Balance Distribution - Pie Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <DollarSign className="h-5 w-5" />
                    <span>Balance Distribution</span>
                  </CardTitle>
                  <CardDescription>Current balance across all cards</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={cardUtilizationData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {cardUtilizationData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                          formatter={(value) => `₹${value.toLocaleString()}`}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 space-y-2">
                    {cardUtilizationData.map((card, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                          <span className="text-muted-foreground">{card.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-medium">₹{card.value.toLocaleString()}</span>
                          <Badge variant={card.utilization > 70 ? "destructive" : card.utilization > 30 ? "secondary" : "default"}>
                            {card.utilization}% used
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Credit Limit Distribution - Pie Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CreditCard className="h-5 w-5" />
                    <span>Credit Limit Distribution</span>
                  </CardTitle>
                  <CardDescription>Total credit available per card</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={creditLimitData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {creditLimitData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                          formatter={(value) => `₹${value.toLocaleString()}`}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 space-y-2">
                    {creditLimitData.map((card, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                          <span className="text-muted-foreground">{card.name}</span>
                        </div>
                        <span className="font-medium">₹{card.value.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Utilization by Card Type - Bar Chart */}
              {utilizationByTypeData.length > 0 && (
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Percent className="h-5 w-5" />
                      <span>Average Utilization by Card Type</span>
                    </CardTitle>
                    <CardDescription>Compare utilization across different card networks</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={utilizationByTypeData}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                          <XAxis dataKey="type" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} label={{ value: 'Utilization %', angle: -90, position: 'insideLeft' }} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--background))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px'
                            }}
                            formatter={(value) => `${value}%`}
                          />
                          <Bar dataKey="avgUtilization" fill="#3b82f6" radius={[8, 8, 0, 0]}>
                            {utilizationByTypeData.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={entry.avgUtilization > 70 ? '#ef4444' : entry.avgUtilization > 30 ? '#f59e0b' : '#22c55e'}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        )}
      </div>
    </ProtectedLayout>
  )
}


