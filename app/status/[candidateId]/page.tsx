"use client"

import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Clock, AlertCircle, ArrowRight, FileText, Award, Calendar } from "lucide-react"
import { getWorkflowStages } from "@/lib/workflow"

interface Application {
  id: string
  fullName: string
  email: string
  submittedAt: string
  stage: string
  score: number | null
  mcqScore?: number
  finalScore?: number
  mcqCompleted?: boolean
  workflowHistory?: Array<{
    stage: string
    timestamp: string
    notes?: string
  }>
}

export default function StatusPage() {
  const params = useParams()
  const candidateId = params.candidateId as string
  const [application, setApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load application from localStorage
    const applications = JSON.parse(localStorage.getItem("applications") || "[]")
    const found = applications.find((app: Application) => app.id === candidateId)
    setApplication(found || null)
    setLoading(false)
  }, [candidateId])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!application) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Application Not Found</h2>
            <p className="text-muted-foreground mb-6">We couldn't find an application with ID: {candidateId}</p>
            <Button onClick={() => (window.location.href = "/apply")}>Submit Application</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const stages = getWorkflowStages()
  const currentStageIndex = stages.findIndex((s) => s.name === application.stage)

  const canTakeMCQ = application.stage === "Phone Screen" && !application.mcqCompleted && application.score !== null

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Application Status</h1>
          <p className="text-muted-foreground">Track your application progress</p>
        </div>

        {/* Application Overview */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>{application.fullName}</CardTitle>
                <CardDescription>Application ID: {application.id}</CardDescription>
              </div>
              <Badge variant={application.stage === "Offer" ? "default" : "secondary"}>{application.stage}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Submitted</p>
                  <p className="font-medium">{new Date(application.submittedAt).toLocaleDateString()}</p>
                </div>
              </div>

              {application.score !== null && (
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Resume Match</p>
                    <p className="font-medium">{application.score}%</p>
                  </div>
                </div>
              )}

              {application.mcqScore !== undefined && (
                <div className="flex items-center gap-3">
                  <Award className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Technical Score</p>
                    <p className="font-medium">{application.mcqScore}%</p>
                  </div>
                </div>
              )}

              {application.finalScore && (
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Final Score</p>
                    <p className="font-medium text-lg">{application.finalScore}%</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* MCQ Test CTA */}
        {canTakeMCQ && (
          <Card className="border-primary">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 rounded-full p-3">
                  <Award className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">Technical Assessment Ready</h3>
                  <p className="text-muted-foreground mb-4">
                    Congratulations! You've been selected to take the technical assessment. Complete it to move forward
                    in the hiring process.
                  </p>
                  <Button onClick={() => (window.location.href = `/mcq/${candidateId}`)}>
                    Start Assessment <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {application.mcqCompleted && (
          <Card className="border-green-600">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="bg-green-100 rounded-full p-3">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">Assessment Completed</h3>
                  <p className="text-muted-foreground">
                    You've successfully completed the technical assessment. Our team is reviewing your results and will
                    contact you with next steps soon.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Application Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Application Timeline</CardTitle>
            <CardDescription>Your progress through our hiring process</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stages.map((stage, index) => {
                const isPast = index < currentStageIndex
                const isCurrent = index === currentStageIndex
                const isFuture = index > currentStageIndex

                return (
                  <div key={stage.name} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          isPast
                            ? "bg-green-600 text-white"
                            : isCurrent
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {isPast ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : isCurrent ? (
                          <Clock className="w-5 h-5" />
                        ) : (
                          <span className="text-sm">{index + 1}</span>
                        )}
                      </div>
                      {index < stages.length - 1 && (
                        <div className={`w-0.5 h-12 ${isPast ? "bg-green-600" : "bg-muted"}`} />
                      )}
                    </div>
                    <div className="flex-1 pb-8">
                      <h4 className={`font-semibold ${isCurrent ? "text-primary" : ""}`}>{stage.name}</h4>
                      <p className="text-sm text-muted-foreground">{stage.description}</p>
                      {isCurrent && (
                        <Badge variant="outline" className="mt-2">
                          Current Stage
                        </Badge>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Back to Home */}
        <div className="text-center">
          <Button variant="outline" onClick={() => (window.location.href = "/")}>
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  )
}
