"use client"

import { ProtectedLayout } from "@/components/layout/protected-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useAppSelector } from "@/lib/hooks"
import { Lightbulb, TrendingUp, AlertCircle, CheckCircle, Target, BarChart3 } from "lucide-react"

interface Tip {
  id: string
  title: string
  description: string
  impact: "high" | "medium" | "low"
  category: "utilization" | "payment" | "mix" | "general"
  priority: number
}

export default function ScoreTipsPage() {
  const { cards, overallUtilization } = useAppSelector((state) => state.cards)

  // Automatically calculate values from actual card data
  const localUtilization = Math.round(overallUtilization)

  // Calculate payment history: assume 100% if no late payments (we don't track this yet, so default to excellent)
  const localPaymentHistory = 100

  // Calculate credit mix: count unique card types
  const localCreditMix = cards.length > 0 ? new Set(cards.map(c => c.cardType)).size : 0

  // Generate personalized tips based on user inputs
  const generateTips = (): Tip[] => {
    const tips: Tip[] = []

    // Credit Utilization Tips
    if (localUtilization > 30) {
      tips.push({
        id: "util-high",
        title: "Reduce Credit Utilization",
        description: `Your credit utilization is ${localUtilization}%. Aim to keep it below 30% of your total credit limit. Consider paying down balances or requesting credit limit increases.`,
        impact: "high",
        category: "utilization",
        priority: 1,
      })
    } else if (localUtilization > 10) {
      tips.push({
        id: "util-medium",
        title: "Optimize Credit Utilization",
        description: `Your credit utilization is ${localUtilization}%. While this is good, keeping it below 10% can further boost your score.`,
        impact: "medium",
        category: "utilization",
        priority: 3,
      })
    } else {
      tips.push({
        id: "util-good",
        title: "Excellent Credit Utilization",
        description: `Your credit utilization of ${localUtilization}% is excellent. Maintain this low utilization to keep your score healthy.`,
        impact: "low",
        category: "utilization",
        priority: 5,
      })
    }

    // Payment History Tips
    if (localPaymentHistory < 90) {
      tips.push({
        id: "payment-poor",
        title: "Improve Payment History",
        description: `Your payment history is ${localPaymentHistory}%. Set up automatic payments and pay all bills on time. Payment history is the most important factor in your credit score.`,
        impact: "high",
        category: "payment",
        priority: 1,
      })
    } else if (localPaymentHistory < 95) {
      tips.push({
        id: "payment-good",
        title: "Maintain Consistent Payments",
        description: `Your payment history is ${localPaymentHistory}%. Continue making on-time payments to reach 95%+ for optimal credit health.`,
        impact: "medium",
        category: "payment",
        priority: 2,
      })
    } else {
      tips.push({
        id: "payment-excellent",
        title: "Outstanding Payment History",
        description: `Your payment history of ${localPaymentHistory}% is excellent. Keep up the great work with on-time payments.`,
        impact: "low",
        category: "payment",
        priority: 6,
      })
    }

    // Credit Mix Tips
    if (localCreditMix < 3) {
      tips.push({
        id: "mix-limited",
        title: "Diversify Credit Mix",
        description: `You have ${localCreditMix} types of credit accounts. Consider adding different types like a credit card, installment loan, or mortgage to improve your credit mix.`,
        impact: "medium",
        category: "mix",
        priority: 4,
      })
    } else if (localCreditMix >= 5) {
      tips.push({
        id: "mix-good",
        title: "Good Credit Mix",
        description: `You have ${localCreditMix} types of credit accounts, which shows good credit management across different account types.`,
        impact: "low",
        category: "mix",
        priority: 7,
      })
    }

    // General Tips
    tips.push({
      id: "monitor-regular",
      title: "Monitor Credit Regularly",
      description:
        "Check your credit reports from all three bureaus at least once a year. Look for errors and dispute any inaccuracies you find.",
      impact: "medium",
      category: "general",
      priority: 3,
    })

    tips.push({
      id: "old-accounts",
      title: "Keep Old Accounts Open",
      description:
        "Don't close old credit cards unless they have annual fees. Older accounts help increase your average account age, which positively impacts your score.",
      impact: "medium",
      category: "general",
      priority: 4,
    })

    return tips.sort((a, b) => a.priority - b.priority)
  }

  const tips = generateTips()

  const getImpactColor = (impact: "high" | "medium" | "low") => {
    switch (impact) {
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200"
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200"
    }
  }

  const getImpactIcon = (impact: "high" | "medium" | "low") => {
    switch (impact) {
      case "high":
        return <AlertCircle className="h-4 w-4" />
      case "medium":
        return <Target className="h-4 w-4" />
      case "low":
        return <CheckCircle className="h-4 w-4" />
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "utilization":
        return <BarChart3 className="h-5 w-5" />
      case "payment":
        return <CheckCircle className="h-5 w-5" />
      case "mix":
        return <TrendingUp className="h-5 w-5" />
      default:
        return <Lightbulb className="h-5 w-5" />
    }
  }

  const getScoreRange = () => {
    let baseScore = 650
    if (localPaymentHistory >= 95) baseScore += 50
    else if (localPaymentHistory >= 90) baseScore += 30
    else if (localPaymentHistory >= 80) baseScore += 10

    if (localUtilization <= 10) baseScore += 40
    else if (localUtilization <= 30) baseScore += 20
    else if (localUtilization <= 50) baseScore += 5

    if (localCreditMix >= 4) baseScore += 20
    else if (localCreditMix >= 3) baseScore += 10

    return Math.min(baseScore, 850)
  }

  const estimatedScore = getScoreRange()

  return (
    <ProtectedLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Score Tips</h1>
          <p className="text-muted-foreground">Get personalized recommendations to improve your credit score</p>
        </div>

        {/* Show message if no cards */}
        {cards.length === 0 && (
          <Card className="border-yellow-500/50 bg-yellow-50 dark:bg-yellow-950/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-900 dark:text-yellow-100">No Credit Cards Found</p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                    Please add at least one credit card to get personalized score tips. Go to the Cards page to add your first card.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Credit Profile - Auto-calculated from your cards */}
        {cards.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Your Credit Profile</CardTitle>
              <CardDescription>Automatically calculated from your credit cards</CardDescription>
            </CardHeader>
            <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Credit Utilization</Label>
                  <Badge variant={localUtilization > 30 ? "destructive" : localUtilization > 10 ? "secondary" : "default"}>
                    {localUtilization}%
                  </Badge>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      localUtilization <= 10 ? 'bg-green-500' :
                      localUtilization <= 30 ? 'bg-yellow-500' :
                      localUtilization <= 60 ? 'bg-orange-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${localUtilization}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">Percentage of credit limit used</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Payment History</Label>
                  <Badge variant={localPaymentHistory >= 95 ? "default" : localPaymentHistory >= 80 ? "secondary" : "destructive"}>
                    {localPaymentHistory}%
                  </Badge>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      localPaymentHistory >= 95 ? 'bg-green-500' :
                      localPaymentHistory >= 80 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${localPaymentHistory}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">Percentage of on-time payments</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Credit Mix</Label>
                  <Badge variant={localCreditMix >= 3 ? "default" : localCreditMix >= 2 ? "secondary" : "destructive"}>
                    {localCreditMix} {localCreditMix === 1 ? 'type' : 'types'}
                  </Badge>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      localCreditMix >= 4 ? 'bg-green-500' :
                      localCreditMix >= 3 ? 'bg-yellow-500' :
                      localCreditMix >= 2 ? 'bg-orange-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${(localCreditMix / 8) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">Number of different credit account types</p>
              </div>
            </div>
          </CardContent>
        </Card>
        )}

        {/* Estimated Score */}
        {cards.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Estimated Credit Score</span>
            </CardTitle>
            <CardDescription>Based on your current credit profile</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <div className="text-4xl font-bold text-primary">{estimatedScore}</div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">
                  {estimatedScore >= 750
                    ? "Excellent"
                    : estimatedScore >= 700
                      ? "Good"
                      : estimatedScore >= 650
                        ? "Fair"
                        : "Poor"}
                </p>
                <p className="text-xs text-muted-foreground">This is an estimate based on typical scoring models</p>
              </div>
            </div>
          </CardContent>
        </Card>
        )}

        {/* Personalized Tips */}
        {cards.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Lightbulb className="h-5 w-5" />
              <span>Personalized Tips</span>
            </CardTitle>
            <CardDescription>Recommendations based on your credit profile</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tips.map((tip) => (
                <div key={tip.id} className="p-4 border border-border rounded-lg">
                  <div className="flex items-start space-x-3">
                    <div className="text-muted-foreground mt-1">{getCategoryIcon(tip.category)}</div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-medium text-foreground">{tip.title}</h3>
                        <Badge className={`${getImpactColor(tip.impact)} flex items-center space-x-1`}>
                          {getImpactIcon(tip.impact)}
                          <span className="capitalize">{tip.impact} Impact</span>
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{tip.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        )}

        {/* Credit Score Factors */}
        <Card>
          <CardHeader>
            <CardTitle>Credit Score Factors</CardTitle>
            <CardDescription>Understanding what affects your credit score</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Payment History</span>
                  <span className="text-sm text-muted-foreground">35%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Credit Utilization</span>
                  <span className="text-sm text-muted-foreground">30%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Length of Credit History</span>
                  <span className="text-sm text-muted-foreground">15%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Credit Mix</span>
                  <span className="text-sm text-muted-foreground">10%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">New Credit</span>
                  <span className="text-sm text-muted-foreground">10%</span>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="font-medium text-foreground">Quick Tips:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Pay all bills on time, every time</li>
                  <li>• Keep credit card balances low</li>
                  <li>• Don't close old credit accounts</li>
                  <li>• Only apply for credit when needed</li>
                  <li>• Monitor your credit reports regularly</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedLayout>
  )
}
