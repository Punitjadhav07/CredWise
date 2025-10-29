"use client"

import { useState } from "react"
import { useAppSelector, useAppDispatch } from "@/lib/hooks.js"
import { addCard, deleteCard, makePayment } from "@/lib/features/cards/cardsSlice.js"
import { addEMI } from "@/lib/features/emi/emiSlice.js"
import { addCreditScore } from "@/lib/features/credit/creditSlice.js"
import { ProtectedLayout } from "@/components/layout/protected-layout.jsx"
import { Card as UICard, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Trash2, Plus, Calendar, DollarSign, Percent, Building, CreditCard as CreditCardIcon, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

export default function CardsPage() {
  const dispatch = useAppDispatch()
  const { cards, totalCreditLimit, totalCurrentBalance, overallUtilization } = useAppSelector((s) => s.cards)

  // Generate a randomized card payload for testing/demo purposes
  const generateRandomCard = () => {
    const cardNames = ["Regalia Gold", "Millennia", "Iconia", "Edge Platinum", "Sapphire One"]
    const banks = ["HDFC Bank", "ICICI Bank", "SBI", "Axis Bank", "Kotak"]
    const types = ["Visa", "Mastercard", "American Express", "RuPay"]

    const randomPick = (arr) => arr[Math.floor(Math.random() * arr.length)]
    const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
    const randomFloat = (min, max, digits = 1) => parseFloat((Math.random() * (max - min) + min).toFixed(digits))

    const creditLimit = randomInt(100000, 400000)
    const currentBalance = randomInt(Math.floor(creditLimit * 0.1), Math.floor(creditLimit * 0.6))
    const minimumPayment = Math.max(500, Math.round(currentBalance * 0.03))
    const interestRate = randomFloat(1.5, 4.0, 1)
    const cardType = randomPick(types)
    const bankName = randomPick(banks)
    const cardName = randomPick(cardNames)
    const last4 = String(randomInt(0, 9999)).padStart(4, "0")

    const today = new Date()
    const daysAhead = randomInt(5, 20)
    const dueDate = new Date(today.getTime() + daysAhead * 24 * 60 * 60 * 1000)

    // Generate a random issue date between 6 months to 3 years ago for realistic credit history
    const monthsAgo = randomInt(6, 36)
    const issueDate = new Date(today.getTime() - monthsAgo * 30 * 24 * 60 * 60 * 1000)

    return {
      cardName: `${bankName} ${cardName}`,
      bankName,
      cardNumber: last4,
      creditLimit,
      currentBalance,
      dueDate: dueDate.toISOString().split("T")[0],
      minimumPayment,
      interestRate,
      cardType,
      issueDate: issueDate.toISOString().split("T")[0],
      status: "Active",
    }
  }

  // Helpers for randomness outside card generation
  const randomPick = (arr) => arr[Math.floor(Math.random() * arr.length)]
  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

  // Generate random EMIs (2-3) with upcoming due dates
  const generateRandomEmis = () => {
    const descriptions = ["Home Loan EMI", "Car Loan EMI", "Education Loan EMI", "Personal Loan EMI"]
    const shuffled = [...descriptions].sort(() => Math.random() - 0.5)
    const count = randomInt(2, 3)
    const today = new Date()
    return shuffled.slice(0, count).map((description) => {
      const days = randomInt(3, 25)
      const dueDate = new Date(today.getTime() + days * 24 * 60 * 60 * 1000)
      const amount = randomInt(1500, 15000)
      return {
        description,
        amount,
        dueDate: dueDate.toISOString().split("T")[0],
      }
    })
  }



  const [isAddCardOpen, setIsAddCardOpen] = useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [selectedCardId, setSelectedCardId] = useState("")
  const [paymentAmount, setPaymentAmount] = useState("")
  const [paymentError, setPaymentError] = useState("")
  const [addCardError, setAddCardError] = useState("")
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)

  const [newCard, setNewCard] = useState({
    cardName: "",
    bankName: "",
    cardNumber: "",
    creditLimit: "",
    currentBalance: "",
    dueDate: "",
    minimumPayment: "",
    interestRate: "",
    cardType: "Visa",
    issueDate: "",
  })

  const handleAddCard = () => {
    setAddCardError("")

    // Validate required fields
    if (!newCard.cardName || !newCard.bankName) {
      setAddCardError("Card name and bank name are required")
      return
    }

    if (!newCard.cardNumber || newCard.cardNumber.length !== 4) {
      setAddCardError("Please enter the last 4 digits of your card")
      return
    }

    const creditLimit = parseFloat(newCard.creditLimit)
    const currentBalance = parseFloat(newCard.currentBalance)
    const interestRate = parseFloat(newCard.interestRate)

    if (isNaN(creditLimit) || creditLimit <= 0) {
      setAddCardError("Please enter a valid credit limit")
      return
    }

    if (isNaN(currentBalance) || currentBalance < 0) {
      setAddCardError("Please enter a valid current balance")
      return
    }

    if (currentBalance > creditLimit) {
      setAddCardError("Current balance cannot exceed credit limit")
      return
    }

    if (!newCard.dueDate) {
      setAddCardError("Please select a due date")
      return
    }

    if (isNaN(interestRate) || interestRate < 0) {
      setAddCardError("Please enter a valid interest rate")
      return
    }

    // Calculate minimum payment (typically 5% of balance or minimum ₹500)
    const minimumPayment = Math.max(500, Math.round(currentBalance * 0.05))

    // Create card object with user input
    const cardData = {
      cardName: newCard.cardName,
      bankName: newCard.bankName,
      cardNumber: newCard.cardNumber,
      creditLimit,
      currentBalance,
      dueDate: newCard.dueDate,
      minimumPayment,
      interestRate,
      cardType: newCard.cardType,
      // Use provided issue date or default to today
      issueDate: newCard.issueDate || new Date().toISOString().split("T")[0],
      status: "Active",
    }

    dispatch(addCard(cardData))

    // After adding a card, generate a few random EMIs
    const emis = generateRandomEmis()
    emis.forEach((emi) => dispatch(addEMI(emi)))

    // Reset form
    setNewCard({
      cardName: "",
      bankName: "",
      cardNumber: "",
      creditLimit: "",
      currentBalance: "",
      dueDate: "",
      minimumPayment: "",
      interestRate: "",
      cardType: "Visa",
      issueDate: "",
    })
    setAddCardError("")
    setIsAddCardOpen(false)

    // Show success message
    setShowSuccessMessage(true)
    setTimeout(() => setShowSuccessMessage(false), 3000)
  }



  const handleMakePayment = () => {
    setPaymentError("")

    const amount = parseFloat(paymentAmount)

    if (!selectedCardId || !paymentAmount) {
      setPaymentError("Please enter a payment amount")
      return
    }

    if (isNaN(amount) || amount <= 0) {
      setPaymentError("Please enter a valid positive amount")
      return
    }

    const card = cards.find(c => c.id === selectedCardId)
    if (card && amount > card.currentBalance) {
      setPaymentError(`Payment amount cannot exceed current balance of ₹${card.currentBalance.toLocaleString()}`)
      return
    }

    dispatch(makePayment({ cardId: selectedCardId, amount }))
    setPaymentAmount("")
    setSelectedCardId("")
    setPaymentError("")
    setIsPaymentOpen(false)
  }

  const getUtilizationColor = (utilization) => {
    if (utilization <= 30) return "text-green-600"
    if (utilization <= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getUtilizationBgColor = (utilization) => {
    if (utilization <= 30) return "bg-green-500"
    if (utilization <= 60) return "bg-yellow-500"
    return "bg-red-500"
  }

  const getCardTypeIcon = (type) => {
    switch (type) {
      case "Visa":
        return <div className="w-8 h-5 bg-blue-600 rounded text-white text-xs flex items-center justify-center font-bold">VISA</div>
      case "Mastercard":
        return <div className="w-8 h-5 bg-red-600 rounded text-white text-xs flex items-center justify-center font-bold">MC</div>
      case "American Express":
        return <div className="w-8 h-5 bg-blue-800 rounded text-white text-xs flex items-center justify-center font-bold">AMEX</div>
      case "RuPay":
        return <div className="w-8 h-5 bg-orange-600 rounded text-white text-xs flex items-center justify-center font-bold">RP</div>
      default:
        return <CreditCardIcon className="h-5 w-5 text-muted-foreground" />
    }
  }

  return (
    <ProtectedLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">My Credit Cards</h1>
            <p className="text-muted-foreground">Manage your credit cards and monitor utilization</p>
          </div>
          <Dialog open={isAddCardOpen} onOpenChange={setIsAddCardOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-sm">
                <Plus className="mr-2 h-4 w-4" />
                Add New Card
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <CreditCardIcon className="h-5 w-5" />
                  Add New Credit Card
                </DialogTitle>
                <DialogDescription>Enter your credit card details to start tracking utilization and payments</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cardName">Card Name</Label>
                  <Input id="cardName" value={newCard.cardName} onChange={(e) => setNewCard({ ...newCard, cardName: e.target.value })} placeholder="e.g., HDFC Regalia Gold" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input id="bankName" value={newCard.bankName} onChange={(e) => setNewCard({ ...newCard, bankName: e.target.value })} placeholder="e.g., HDFC Bank" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Last 4 Digits</Label>
                  <Input id="cardNumber" value={newCard.cardNumber} onChange={(e) => setNewCard({ ...newCard, cardNumber: e.target.value })} placeholder="1234" maxLength={4} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="creditLimit">Credit Limit (₹)</Label>
                    <Input id="creditLimit" type="number" value={newCard.creditLimit} onChange={(e) => setNewCard({ ...newCard, creditLimit: e.target.value })} placeholder="200000" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currentBalance">Current Balance (₹)</Label>
                    <Input id="currentBalance" type="number" value={newCard.currentBalance} onChange={(e) => setNewCard({ ...newCard, currentBalance: e.target.value })} placeholder="45000" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cardType">Card Type</Label>
                  <Select value={newCard.cardType} onValueChange={(value) => setNewCard({ ...newCard, cardType: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Visa">Visa</SelectItem>
                      <SelectItem value="Mastercard">Mastercard</SelectItem>
                      <SelectItem value="American Express">American Express</SelectItem>
                      <SelectItem value="RuPay">RuPay</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input id="dueDate" type="date" value={newCard.dueDate} onChange={(e) => setNewCard({ ...newCard, dueDate: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="issueDate">Issue Date (Optional)</Label>
                    <Input id="issueDate" type="date" value={newCard.issueDate} onChange={(e) => setNewCard({ ...newCard, issueDate: e.target.value })} placeholder="When did you get this card?" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="interestRate">Interest Rate (%)</Label>
                  <Input id="interestRate" type="number" step="0.1" value={newCard.interestRate} onChange={(e) => setNewCard({ ...newCard, interestRate: e.target.value })} placeholder="3.5" />
                </div>
                {addCardError && (
                  <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    {addCardError}
                  </div>
                )}
                <div className="flex gap-3">
                  <Button onClick={handleAddCard} className="flex-1" size="lg">Add Card</Button>
                  <Button
                    onClick={() => {
                      const demo = generateRandomCard()
                      setNewCard({
                        ...demo,
                        creditLimit: demo.creditLimit.toString(),
                        currentBalance: demo.currentBalance.toString(),
                        interestRate: demo.interestRate.toString(),
                      })
                    }}
                    variant="outline"
                    className="flex-1"
                    size="lg"
                  >
                    Generate Demo
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Success Message */}
        {showSuccessMessage && (
          <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2">
            <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-4 shadow-lg flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-full">
                <CreditCardIcon className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="font-medium text-green-900 dark:text-green-100">Card Added Successfully!</p>
                <p className="text-sm text-green-700 dark:text-green-300">Your card has been added and EMIs generated</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <UICard className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">Total Credit Limit</CardTitle>
              <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-full">
                <Percent className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">₹{totalCreditLimit.toLocaleString()}</div>
              <p className="text-xs text-blue-600 dark:text-blue-400">Across {cards.length} {cards.length === 1 ? "card" : "cards"}</p>
            </CardContent>
          </UICard>

          <UICard className="border-0 shadow-sm bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-orange-700 dark:text-orange-300">Total Outstanding</CardTitle>
              <div className="p-2 bg-orange-100 dark:bg-orange-800 rounded-full">
                <DollarSign className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">₹{totalCurrentBalance.toLocaleString()}</div>
              <p className="text-xs text-orange-600 dark:text-orange-400">Current balance</p>
            </CardContent>
          </UICard>

          <UICard className={cn("border-0 shadow-sm", overallUtilization <= 30 ? "bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900" : overallUtilization <= 60 ? "bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900" : "bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900")}> 
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={cn("text-sm font-medium", overallUtilization <= 30 ? "text-green-700 dark:text-green-300" : overallUtilization <= 60 ? "text-yellow-700 dark:text-yellow-300" : "text-red-700 dark:text-red-300")}>Overall Utilization</CardTitle>
              <div className={cn("p-2 rounded-full", overallUtilization <= 30 ? "bg-green-100 dark:bg-green-800" : overallUtilization <= 60 ? "bg-yellow-100 dark:bg-yellow-800" : "bg-red-100 dark:bg-red-800")}></div>
            </CardHeader>
            <CardContent>
              <div className={cn("text-2xl font-bold", overallUtilization <= 30 ? "text-green-900 dark:text-green-100" : overallUtilization <= 60 ? "text-yellow-900 dark:text-yellow-100" : "text-red-900 dark:text-red-100")}>{overallUtilization.toFixed(1)}%</div>
              <p className={cn("text-xs", overallUtilization <= 30 ? "text-green-600 dark:text-green-400" : overallUtilization <= 60 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400")}>{overallUtilization <= 30 ? "Excellent" : overallUtilization <= 60 ? "Good" : "High Risk"}</p>
            </CardContent>
          </UICard>
        </div>

        {cards.length === 0 ? (
          <UICard className="border-2 border-dashed border-muted-foreground/25">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <CreditCardIcon className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-semibold text-muted-foreground mb-2">No Credit Cards Added</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-sm">Add your first credit card to start tracking utilization and managing payments</p>
              <Button onClick={() => setIsAddCardOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Your First Card</Button>
            </CardContent>
          </UICard>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {cards.map((card) => {
              const utilization = (card.currentBalance / card.creditLimit) * 100
              const isOverdue = new Date(card.dueDate) < new Date()
              const availableCredit = card.creditLimit - card.currentBalance
              return (
                <UICard key={card.id} className={cn("relative overflow-hidden border-0 shadow-md hover:shadow-lg transition-all duration-200", isOverdue && "ring-2 ring-red-200 dark:ring-red-800")}> 
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800" />
                  <div className="relative">
                    <CardHeader className="pb-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          {getCardTypeIcon(card.cardType)}
                          <div>
                            <CardTitle className="text-lg font-semibold">{card.cardName}</CardTitle>
                            <CardDescription className="flex items-center space-x-2 text-sm">
                              <Building className="h-3 w-3" />
                              <span>{card.bankName}</span>
                              <span className="text-muted-foreground/60">•</span>
                              <span className="font-mono">•••• {card.cardNumber}</span>
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {isOverdue && (
                            <div className="flex items-center space-x-1 text-red-600 bg-red-50 dark:bg-red-950 px-2 py-1 rounded-full">
                              <AlertTriangle className="h-3 w-3" />
                              <span className="text-xs font-medium">Overdue</span>
                            </div>
                          )}
                          <Badge variant={card.status === "Active" ? "default" : "secondary"} className="text-xs">{card.status}</Badge>
                          <Button variant="ghost" size="icon" onClick={() => dispatch(deleteCard(card.id))} className="text-muted-foreground hover:text-red-600 h-8 w-8"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-muted-foreground">Credit Limit</p>
                          <p className="text-xl font-bold">₹{card.creditLimit.toLocaleString()}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-muted-foreground">Available Credit</p>
                          <p className="text-xl font-bold text-green-600">₹{availableCredit.toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <p className="text-sm font-medium text-muted-foreground">Current Balance</p>
                          <div className="flex items-center space-x-2">
                            <div className={cn("px-2 py-1 rounded-full text-xs font-medium", utilization <= 30 ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" : utilization <= 60 ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300" : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300")}>{utilization.toFixed(1)}% utilized</div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                            <div className={cn("h-3 rounded-full transition-all duration-500 ease-out", getUtilizationBgColor(utilization))} style={{ width: `${Math.min(utilization, 100)}%` }} />
                          </div>
                          <p className="text-lg font-bold">₹{card.currentBalance.toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-muted">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-muted-foreground flex items-center"><Calendar className="h-3 w-3 mr-1" />Due Date</p>
                          <p className={cn("text-sm font-semibold", isOverdue ? "text-red-600" : "text-foreground")}>{new Date(card.dueDate).toLocaleDateString()}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-muted-foreground">Minimum Payment</p>
                          <p className="text-sm font-semibold">₹{card.minimumPayment.toLocaleString()}</p>
                        </div>
                      </div>
                      {card.lastPaymentDate && (
                        <div className="text-xs text-muted-foreground pt-3 border-t border-muted/50">
                          <span className="font-medium">Last payment:</span> ₹{card.lastPaymentAmount?.toLocaleString()} on {new Date(card.lastPaymentDate).toLocaleDateString()}
                        </div>
                      )}
                      <Button onClick={() => { setSelectedCardId(card.id); setIsPaymentOpen(true) }} className={cn("w-full font-semibold", isOverdue ? "bg-red-600 hover:bg-red-700 text-white" : "bg-primary hover:bg-primary/90")} size="lg">{isOverdue ? "Pay Now (Overdue)" : "Make Payment"}</Button>
                    </CardContent>
                  </div>
                </UICard>
              )
            })}
          </div>
        )}

        <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><DollarSign className="h-5 w-5" />Make Payment</DialogTitle>
              <DialogDescription>Enter the payment amount for your credit card</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="paymentAmount">Payment Amount (₹)</Label>
                <Input id="paymentAmount" type="number" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} placeholder="Enter amount" className="text-lg" />
              </div>
              {paymentError && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  {paymentError}
                </div>
              )}
              <div className="flex space-x-3">
                <Button onClick={handleMakePayment} className="flex-1" size="lg">Confirm Payment</Button>
                <Button variant="outline" onClick={() => setIsPaymentOpen(false)} className="flex-1" size="lg">Cancel</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </ProtectedLayout>
  )
}


