"use client"

import { useState } from "react"
import { ProtectedLayout } from "@/components/layout/protected-layout.jsx"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useAppSelector, useAppDispatch } from "@/lib/hooks.js"
import { addEMI, updateEMIStatus, deleteEMI } from "@/lib/features/emi/emiSlice.js"
import { Plus, Calendar, CreditCard, Check, Trash2, AlertCircle } from "lucide-react"
import { format, isAfter, isBefore } from "date-fns"

export default function EMITrackerPage() {
  const [showAddForm, setShowAddForm] = useState(false)
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [dueDate, setDueDate] = useState("")

  const dispatch = useAppDispatch()
  const { emis } = useAppSelector((state) => state.emi)

  const handleAddEMI = (e) => {
    e.preventDefault()
    if (!description || !amount || !dueDate) return

    dispatch(addEMI({ description, amount: parseFloat(amount), dueDate }))

    setDescription("")
    setAmount("")
    setDueDate("")
    setShowAddForm(false)
  }

  const handleStatusToggle = (id, currentStatus) => {
    dispatch(updateEMIStatus({ id, status: currentStatus === "pending" ? "paid" : "pending" }))
  }

  const handleDeleteEMI = (id) => {
    dispatch(deleteEMI(id))
  }

  const sortedEMIs = [...emis].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())

  const today = new Date()
  today.setHours(0, 0, 0, 0) // Reset to start of day for accurate comparison
  const upcomingEMIs = sortedEMIs.filter((emi) => {
    if (emi.status !== "pending") return false
    const dueDate = new Date(emi.dueDate)
    dueDate.setHours(0, 0, 0, 0)
    return dueDate >= today
  })
  const overdueEMIs = sortedEMIs.filter((emi) => {
    if (emi.status !== "pending") return false
    const dueDate = new Date(emi.dueDate)
    dueDate.setHours(0, 0, 0, 0)
    return dueDate < today
  })
  const paidEMIs = sortedEMIs.filter((emi) => emi.status === "paid")

  const totalPending = emis.filter((emi) => emi.status === "pending").reduce((sum, emi) => sum + emi.amount, 0)
  const totalOverdue = overdueEMIs.reduce((sum, emi) => sum + emi.amount, 0)

  const getDueDateStatus = (dueDate) => {
    const due = new Date(dueDate)
    const daysDiff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    if (daysDiff < 0) return { status: "overdue", color: "destructive", text: `${Math.abs(daysDiff)} days overdue` }
    if (daysDiff <= 3) return { status: "due-soon", color: "secondary", text: `Due in ${daysDiff} days` }
    return { status: "upcoming", color: "outline", text: `Due in ${daysDiff} days` }
  }

  return (
    <ProtectedLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">EMI Tracker</h1>
            <p className="text-muted-foreground">Manage your loan payments and due dates</p>
          </div>
          <Button onClick={() => setShowAddForm(true)} className="flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add EMI</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{totalPending.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">{emis.filter((e) => e.status === "pending").length} EMIs</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue Amount</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">₹{totalOverdue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">{overdueEMIs.length} overdue EMIs</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {
                  emis.filter((emi) => {
                    const emiDate = new Date(emi.dueDate)
                    return (
                      emi.status === "pending" &&
                      emiDate.getMonth() === today.getMonth() &&
                      emiDate.getFullYear() === today.getFullYear()
                    )
                  }).length
                }
              </div>
              <p className="text-xs text-muted-foreground">EMIs due this month</p>
            </CardContent>
          </Card>
        </div>

        {overdueEMIs.length > 0 && (
          <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-red-800 dark:text-red-200">
                <AlertCircle className="h-5 w-5" />
                <span>Overdue EMIs</span>
              </CardTitle>
              <CardDescription className="text-red-700 dark:text-red-300">These EMIs are past their due date</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {overdueEMIs.map((emi) => {
                  const dueDateInfo = getDueDateStatus(emi.dueDate)
                  return (
                    <div key={emi.id} className="flex items-center justify-between p-4 bg-white dark:bg-red-900/20 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-medium text-foreground">{emi.description}</h3>
                          <Badge variant={dueDateInfo.color}>{dueDateInfo.text}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">Due: {format(new Date(emi.dueDate), "MMM dd, yyyy")}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-lg font-semibold text-foreground">₹{emi.amount.toLocaleString()}</span>
                        <div className="flex space-x-1">
                          <Button variant="outline" size="sm" onClick={() => handleStatusToggle(emi.id, emi.status)} className="text-green-600 hover:text-green-700">
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDeleteEMI(emi.id)} className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Upcoming EMIs</CardTitle>
            <CardDescription>Your scheduled loan payments</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingEMIs.length > 0 ? (
              <div className="space-y-3">
                {upcomingEMIs.map((emi) => {
                  const dueDateInfo = getDueDateStatus(emi.dueDate)
                  return (
                    <div key={emi.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-medium text-foreground">{emi.description}</h3>
                          <Badge variant={dueDateInfo.color}>{dueDateInfo.text}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">Due: {format(new Date(emi.dueDate), "MMM dd, yyyy")}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-lg font-semibold text-foreground">₹{emi.amount.toLocaleString()}</span>
                        <div className="flex space-x-1">
                          <Button variant="outline" size="sm" onClick={() => handleStatusToggle(emi.id, emi.status)} className="text-green-600 hover:text-green-700">
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDeleteEMI(emi.id)} className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No upcoming EMIs</p>
              </div>
            )}
          </CardContent>
        </Card>

        {paidEMIs.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Paid EMIs</CardTitle>
              <CardDescription>Recently completed payments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {paidEMIs.slice(0, 5).map((emi) => (
                  <div key={emi.id} className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="font-medium text-foreground">{emi.description}</h3>
                        <Badge variant="outline" className="text-green-600 border-green-600">Paid</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Due: {format(new Date(emi.dueDate), "MMM dd, yyyy")}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-lg font-semibold text-green-600">₹{emi.amount.toLocaleString()}</span>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteEMI(emi.id)} className="text-red-600 hover:text-red-700">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {showAddForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Add New EMI</CardTitle>
                <CardDescription>Add a loan payment to track</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddEMI} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input id="description" placeholder="e.g., Home Loan EMI, Car Loan EMI" value={description} onChange={(e) => setDescription(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount (₹)</Label>
                    <Input id="amount" type="number" min="1" step="0.01" placeholder="Enter EMI amount" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
                  </div>
                  <div className="flex space-x-2">
                    <Button type="submit" className="flex-1">Add EMI</Button>
                    <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </ProtectedLayout>
  )
}


