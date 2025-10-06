"use client"

import { useState } from "react"
import { ProtectedLayout } from "@/components/layout/protected-layout.jsx"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useAppSelector, useAppDispatch } from "@/lib/hooks.js"
import { addDispute, updateDisputeStatus } from "@/lib/features/dispute/disputeSlice.js"
import { Plus, AlertTriangle, CheckCircle, Clock, FileText } from "lucide-react"
import { format } from "date-fns"

export default function DisputesPage() {
  const [showAddForm, setShowAddForm] = useState(false)
  const [description, setDescription] = useState("")
  const [bureau, setBureau] = useState("CIBIL")

  const dispatch = useAppDispatch()
  const { disputes } = useAppSelector((state) => state.dispute)

  const handleAddDispute = (e) => {
    e.preventDefault()
    if (!description || !bureau) return
    dispatch(addDispute({ description, bureau }))
    setDescription("")
    setBureau("CIBIL")
    setShowAddForm(false)
  }

  const handleStatusUpdate = (id, status) => {
    dispatch(updateDisputeStatus({ id, status }))
  }

  const openDisputes = disputes.filter((d) => d.status === "open")
  const resolvedDisputes = disputes.filter((d) => d.status === "resolved")

  const getStatusIcon = (status) => (status === "open" ? <Clock className="h-4 w-4 text-orange-600" /> : <CheckCircle className="h-4 w-4 text-green-600" />)
  const getStatusColor = (status) => (status === "open" ? "secondary" : "outline")
  const getBureauColor = (b) => {
    switch (b) {
      case "CIBIL":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200"
      case "Experian":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200"
      case "Equifax":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200"
    }
  }

  return (
    <ProtectedLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Credit Disputes</h1>
            <p className="text-muted-foreground">Flag incorrect entries and track dispute resolution</p>
          </div>
          <Button onClick={() => setShowAddForm(true)} className="flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>File Dispute</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Disputes</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{disputes.length}</div>
              <p className="text-xs text-muted-foreground">All time disputes filed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open Disputes</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{openDisputes.length}</div>
              <p className="text-xs text-muted-foreground">Pending resolution</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Resolved</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{resolvedDisputes.length}</div>
              <p className="text-xs text-muted-foreground">Successfully resolved</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <span>Open Disputes</span>
            </CardTitle>
            <CardDescription>Disputes currently under review</CardDescription>
          </CardHeader>
          <CardContent>
            {openDisputes.length > 0 ? (
              <div className="space-y-4">
                {openDisputes.map((dispute) => (
                  <div key={dispute.id} className="p-4 border border-border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <Badge className={getBureauColor(dispute.bureau)}>{dispute.bureau}</Badge>
                          <Badge variant={getStatusColor(dispute.status)} className="flex items-center space-x-1">
                            {getStatusIcon(dispute.status)}
                            <span className="capitalize">{dispute.status}</span>
                          </Badge>
                        </div>
                        <p className="text-foreground font-medium mb-2">{dispute.description}</p>
                        <p className="text-sm text-muted-foreground">Filed on {format(new Date(dispute.createdAt), "MMM dd, yyyy 'at' h:mm a")}</p>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleStatusUpdate(dispute.id, "resolved")} className="text-green-600 hover:text-green-700">
                          Mark Resolved
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No open disputes</p>
                <p className="text-sm text-muted-foreground mt-1">File a dispute if you find incorrect information on your credit report</p>
              </div>
            )}
          </CardContent>
        </Card>

        {resolvedDisputes.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span>Resolved Disputes</span>
              </CardTitle>
              <CardDescription>Successfully resolved disputes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {resolvedDisputes.slice(0, 5).map((dispute) => (
                  <div key={dispute.id} className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <Badge className={getBureauColor(dispute.bureau)}>{dispute.bureau}</Badge>
                          <Badge variant={getStatusColor(dispute.status)} className="flex items-center space-x-1">
                            {getStatusIcon(dispute.status)}
                            <span className="capitalize">{dispute.status}</span>
                          </Badge>
                        </div>
                        <p className="text-foreground font-medium mb-2">{dispute.description}</p>
                        <p className="text-sm text-muted-foreground">Filed on {format(new Date(dispute.createdAt), "MMM dd, yyyy 'at' h:mm a")}</p>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleStatusUpdate(dispute.id, "open")} className="text-orange-600 hover:text-orange-700">
                          Reopen
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                {resolvedDisputes.length > 5 && (
                  <p className="text-sm text-muted-foreground text-center">And {resolvedDisputes.length - 5} more resolved disputes...</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>How to File a Dispute</CardTitle>
            <CardDescription>Guidelines for disputing incorrect credit report information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="font-medium text-foreground">Common Dispute Reasons:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Incorrect personal information</li>
                    <li>• Accounts that don't belong to you</li>
                    <li>• Wrong payment history</li>
                    <li>• Incorrect account balances</li>
                    <li>• Duplicate accounts</li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium text-foreground">What to Include:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Clear description of the error</li>
                    <li>• Account details (if applicable)</li>
                    <li>• Why you believe it's incorrect</li>
                    <li>• Supporting documentation</li>
                    <li>• Your contact information</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {showAddForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>File a Dispute</CardTitle>
                <CardDescription>Report incorrect information on your credit report</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddDispute} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bureau">Credit Bureau</Label>
                    <Select value={bureau} onValueChange={(value) => setBureau(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CIBIL">CIBIL</SelectItem>
                        <SelectItem value="Experian">Experian</SelectItem>
                        <SelectItem value="Equifax">Equifax</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Dispute Description</Label>
                    <Textarea id="description" placeholder="Describe the incorrect information and why you believe it's wrong..." value={description} onChange={(e) => setDescription(e.target.value)} rows={4} required />
                  </div>
                  <div className="flex space-x-2">
                    <Button type="submit" className="flex-1">File Dispute</Button>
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


