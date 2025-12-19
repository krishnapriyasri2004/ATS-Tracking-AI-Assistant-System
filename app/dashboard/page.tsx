"use client"

import { useState, useEffect, useMemo } from "react"
import { ApplyNavigation } from "@/components/apply-navigation"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { processApplication } from "@/lib/resume-parser"
import { getStageColor, getScoreBadgeColor, workflowStages, getNextStages, type WorkflowStage } from "@/lib/workflow"
import { simulateMCQCompletion, generateMCQTest, processMCQResult, calculateFinalScore } from "@/lib/mcq-engine"
import {
  Search,
  TrendingUp,
  Users,
  Clock,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Globe,
  ArrowUpDown,
  ArrowRight,
  History,
  Award,
  BarChart3,
  Send,
} from "lucide-react"
import { WorkflowPipeline } from "@/components/workflow-pipeline"

type SortField = "score" | "date" | "name" | "finalScore"
type SortOrder = "asc" | "desc"

export default function DashboardPage() {
  const [applications, setApplications] = useState<any[]>([])
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [stageFilter, setStageFilter] = useState<string>("all")
  const [sortField, setSortField] = useState<SortField>("score")
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc")

  useEffect(() => {
    loadApplications()
  }, [])

  const loadApplications = () => {
    const stored = localStorage.getItem("applications") || "[]"
    const apps = JSON.parse(stored)
    const processed = apps.map((app: any) => {
      if (!app.processed) {
        return processApplication(app)
      }
      return app
    })
    localStorage.setItem("applications", JSON.stringify(processed))
    setApplications(processed)
  }

  // Filter and sort applications
  const filteredAndSorted = useMemo(() => {
    let filtered = applications

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (app) =>
          app.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          app.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          app.parsed?.skills.some((skill: string) => skill.toLowerCase().includes(searchQuery.toLowerCase())),
      )
    }

    // Stage filter
    if (stageFilter !== "all") {
      filtered = filtered.filter((app) => app.stage === stageFilter)
    }

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0

      switch (sortField) {
        case "score":
          comparison = (b.matchScore?.overall || 0) - (a.matchScore?.overall || 0)
          break
        case "finalScore":
          comparison = (b.finalScore || 0) - (a.finalScore || 0)
          break
        case "date":
          comparison = new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
          break
        case "name":
          comparison = a.fullName.localeCompare(b.fullName)
          break
      }

      return sortOrder === "asc" ? -comparison : comparison
    })

    return sorted
  }, [applications, searchQuery, stageFilter, sortField, sortOrder])

  // Calculate stats
  const stats = useMemo(() => {
    const total = applications.length
    const avgScore =
      applications.length > 0
        ? Math.round(applications.reduce((sum, app) => sum + (app.matchScore?.overall || 0), 0) / applications.length)
        : 0
    const highScoreCandidates = applications.filter((app) => app.matchScore?.overall >= 80).length
    const completedMCQ = applications.filter((app) => app.mcqResult).length

    return { total, avgScore, highScoreCandidates, completedMCQ }
  }, [applications])

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortOrder("desc")
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <ApplyNavigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Recruiter Dashboard</h1>
          <p className="text-muted-foreground">Manage applications and track candidates through the hiring process</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Total Applicants
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Average Match Score
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.avgScore}%</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Award className="w-4 h-4" />
                High Scoring (&gt;80%)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.highScoreCandidates}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Completed MCQs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.completedMCQ}</div>
            </CardContent>
          </Card>
        </div>

        {/* Workflow Pipeline */}
        <div className="mb-8">
          <WorkflowPipeline applications={applications} onStageClick={(stage) => setStageFilter(stage)} />
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={stageFilter} onValueChange={setStageFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filter by stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stages</SelectItem>
                  {workflowStages.map((stage) => (
                    <SelectItem key={stage} value={stage}>
                      {stage}
                    </SelectItem>
                  ))}
                  <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Sorting */}
        <div className="flex gap-2 mb-4">
          <Button variant={sortField === "score" ? "default" : "outline"} size="sm" onClick={() => toggleSort("score")}>
            Resume Score
            {sortField === "score" && <ArrowUpDown className="ml-2 w-4 h-4" />}
          </Button>
          <Button
            variant={sortField === "finalScore" ? "default" : "outline"}
            size="sm"
            onClick={() => toggleSort("finalScore")}
          >
            Final Rank
            {sortField === "finalScore" && <ArrowUpDown className="ml-2 w-4 h-4" />}
          </Button>
          <Button variant={sortField === "date" ? "default" : "outline"} size="sm" onClick={() => toggleSort("date")}>
            Date
            {sortField === "date" && <ArrowUpDown className="ml-2 w-4 h-4" />}
          </Button>
          <Button variant={sortField === "name" ? "default" : "outline"} size="sm" onClick={() => toggleSort("name")}>
            Name
            {sortField === "name" && <ArrowUpDown className="ml-2 w-4 h-4" />}
          </Button>
        </div>

        {/* Candidates List */}
        <div className="space-y-4">
          {filteredAndSorted.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg text-muted-foreground">No candidates found</p>
                <p className="text-sm text-muted-foreground mt-2">
                  {applications.length === 0
                    ? "Applications will appear here once candidates apply"
                    : "Try adjusting your filters"}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredAndSorted.map((candidate, index) => (
              <Card
                key={candidate.id}
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedCandidate(candidate)}
              >
                <CardContent className="py-4">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Name and Contact */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        {candidate.finalScore && (
                          <Badge
                            variant="outline"
                            className="bg-gradient-to-r from-amber-100 to-orange-100 border-amber-300 text-amber-900 font-bold"
                          >
                            #{index + 1} Rank
                          </Badge>
                        )}
                        <h3 className="text-lg font-semibold truncate">{candidate.fullName}</h3>
                        <Badge className={getStageColor(candidate.stage)}>{candidate.stage}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {candidate.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {candidate.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {candidate.location}
                        </span>
                      </div>
                    </div>

                    {/* Scores and Details Button */}
                    <div className="flex items-center gap-4">
                      {candidate.finalScore && (
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground mb-1">Final Score</div>
                          <Badge
                            className="bg-gradient-to-r from-green-100 to-emerald-100 border-green-300 text-green-900"
                            variant="outline"
                          >
                            <span className="text-xl font-bold">{candidate.finalScore}%</span>
                          </Badge>
                        </div>
                      )}

                      <div className="text-center">
                        <div className="text-sm text-muted-foreground mb-1">Resume Match</div>
                        <Badge className={getScoreBadgeColor(candidate.matchScore?.overall || 0)} variant="outline">
                          <span className="text-lg font-bold">{candidate.matchScore?.overall || 0}%</span>
                        </Badge>
                      </div>

                      {candidate.mcqResult && (
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground mb-1">MCQ Score</div>
                          <Badge className={getScoreBadgeColor(candidate.mcqResult.score)} variant="outline">
                            <span className="text-lg font-bold">{candidate.mcqResult.score}%</span>
                          </Badge>
                        </div>
                      )}

                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  </div>

                  {/* Skills Preview */}
                  {candidate.parsed?.skills && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {candidate.parsed.skills.slice(0, 6).map((skill: string) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {candidate.parsed.skills.length > 6 && (
                        <Badge variant="secondary" className="text-xs">
                          +{candidate.parsed.skills.length - 6} more
                        </Badge>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>

      {/* Candidate Detail Modal */}
      {selectedCandidate && (
        <CandidateDetailModal
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
          onUpdate={(updated) => {
            const newApps = applications.map((app) => (app.id === updated.id ? updated : app))
            setApplications(newApps)
            localStorage.setItem("applications", JSON.stringify(newApps))
            setSelectedCandidate(updated)
          }}
        />
      )}
    </div>
  )
}

// Candidate Detail Modal Component
function CandidateDetailModal({
  candidate,
  onClose,
  onUpdate,
}: {
  candidate: any
  onClose: () => void
  onUpdate: (candidate: any) => void
}) {
  const [showWorkflow, setShowWorkflow] = useState(false)
  const [selectedStage, setSelectedStage] = useState<WorkflowStage | "">("")
  const [transitionNotes, setTransitionNotes] = useState("")

  const handleStageTransition = () => {
    if (!selectedStage) return

    const updated = {
      ...candidate,
      stage: selectedStage,
      stageHistory: [
        ...(candidate.stageHistory || []),
        {
          from: candidate.stage,
          to: selectedStage,
          timestamp: new Date().toISOString(),
          notes: transitionNotes,
        },
      ],
    }

    onUpdate(updated)
    setSelectedStage("")
    setTransitionNotes("")
    setShowWorkflow(false)
  }

  const handleInviteMCQ = () => {
    const testQuestions = generateMCQTest(10)
    const simulatedAttempts = simulateMCQCompletion(testQuestions)
    const mcqResult = processMCQResult(candidate.id, simulatedAttempts, testQuestions)
    const finalScore = calculateFinalScore(candidate.matchScore.overall, mcqResult.score)

    const updated = {
      ...candidate,
      stage: "Completed_MCQs",
      mcqResult,
      finalScore,
      stageHistory: [
        ...(candidate.stageHistory || []),
        {
          from: candidate.stage,
          to: "Completed_MCQs",
          timestamp: new Date().toISOString(),
          notes: "MCQ assessment completed (simulated for demo)",
        },
      ],
    }

    onUpdate(updated)
  }

  const nextStages = getNextStages(candidate.stage)

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{candidate.fullName}</DialogTitle>
          <DialogDescription>Application Details and Match Analysis</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {candidate.finalScore && (
            <Card className="border-green-500 bg-green-50/50">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Final Ranking Score</div>
                    <div className="text-3xl font-bold text-green-700">{candidate.finalScore}%</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Combined: Resume ({candidate.matchScore.overall}%) + MCQ ({candidate.mcqResult.score}%)
                    </p>
                  </div>
                  <Award className="w-12 h-12 text-green-600" />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Current Stage and Workflow Actions */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <div className="text-sm text-muted-foreground mb-1">Current Stage</div>
              <Badge className={getStageColor(candidate.stage)} variant="outline">
                {candidate.stage}
              </Badge>
            </div>
            <div className="flex gap-2">
              {candidate.stage === "Shortlisted" && !candidate.mcqResult && (
                <Button onClick={handleInviteMCQ} variant="default">
                  <Send className="w-4 h-4 mr-2" />
                  Invite to MCQ (Auto-complete)
                </Button>
              )}
              <Button onClick={() => setShowWorkflow(!showWorkflow)} variant="outline">
                <ArrowRight className="w-4 h-4 mr-2" />
                Move to Next Stage
              </Button>
            </div>
          </div>

          {/* Workflow Transition Form */}
          {showWorkflow && (
            <Card className="border-primary">
              <CardContent className="pt-6 space-y-4">
                <div>
                  <Label htmlFor="stage">Move to Stage</Label>
                  <Select value={selectedStage} onValueChange={(value) => setSelectedStage(value as WorkflowStage)}>
                    <SelectTrigger id="stage">
                      <SelectValue placeholder="Select next stage" />
                    </SelectTrigger>
                    <SelectContent>
                      {nextStages.map((stage) => (
                        <SelectItem key={stage} value={stage}>
                          {stage}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notes">Notes (optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add notes about this transition..."
                    value={transitionNotes}
                    onChange={(e) => setTransitionNotes(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleStageTransition} disabled={!selectedStage}>
                    Confirm Transition
                  </Button>
                  <Button variant="outline" onClick={() => setShowWorkflow(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* MCQ results section */}
          {candidate.mcqResult && (
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                MCQ Assessment Results
              </h3>
              <Card>
                <CardContent className="pt-6 space-y-4">
                  <div className="text-center py-4 border-b">
                    <div className="text-4xl font-bold text-primary mb-1">{candidate.mcqResult.score}%</div>
                    <p className="text-sm text-muted-foreground">Overall MCQ Score</p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between mb-2 text-sm">
                        <span>Technical Knowledge</span>
                        <span className="font-semibold">{candidate.mcqResult.categoryBreakdown.technical}%</span>
                      </div>
                      <Progress value={candidate.mcqResult.categoryBreakdown.technical} />
                    </div>

                    <div>
                      <div className="flex justify-between mb-2 text-sm">
                        <span>Problem Solving</span>
                        <span className="font-semibold">{candidate.mcqResult.categoryBreakdown.problemSolving}%</span>
                      </div>
                      <Progress value={candidate.mcqResult.categoryBreakdown.problemSolving} />
                    </div>

                    <div>
                      <div className="flex justify-between mb-2 text-sm">
                        <span>System Design</span>
                        <span className="font-semibold">{candidate.mcqResult.categoryBreakdown.systemDesign}%</span>
                      </div>
                      <Progress value={candidate.mcqResult.categoryBreakdown.systemDesign} />
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground pt-2 border-t">
                    <Clock className="w-4 h-4" />
                    <span>
                      Completed in {Math.floor(candidate.mcqResult.totalTimeTaken / 60)}m{" "}
                      {candidate.mcqResult.totalTimeTaken % 60}s
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Stage History */}
          {candidate.stageHistory && candidate.stageHistory.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <History className="w-5 h-5" />
                Stage History
              </h3>
              <div className="space-y-3">
                {candidate.stageHistory.map((transition: any, i: number) => (
                  <Card key={i} className="border-l-4" style={{ borderLeftColor: "hsl(var(--primary))" }}>
                    <CardContent className="py-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={getStageColor(transition.from)}>
                            {transition.from}
                          </Badge>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <Badge variant="outline" className={getStageColor(transition.to)}>
                            {transition.to}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(transition.timestamp).toLocaleString()}
                        </span>
                      </div>
                      {transition.notes && <p className="text-sm text-muted-foreground">{transition.notes}</p>}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Contact Information</h3>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <a href={`mailto:${candidate.email}`} className="text-primary hover:underline">
                  {candidate.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <a href={`tel:${candidate.phone}`} className="text-primary hover:underline">
                  {candidate.phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span>{candidate.location}</span>
              </div>
              {candidate.linkedIn && (
                <div className="flex items-center gap-2">
                  <Linkedin className="w-4 h-4 text-muted-foreground" />
                  <a
                    href={candidate.linkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline truncate"
                  >
                    LinkedIn Profile
                  </a>
                </div>
              )}
              {candidate.portfolio && (
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <a
                    href={candidate.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline truncate"
                  >
                    Portfolio
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Match Score Breakdown */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Match Analysis</h3>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-primary">{candidate.matchScore.skillMatch}%</div>
                    <div className="text-xs text-muted-foreground mt-1">Skills Match</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-primary">{candidate.matchScore.experienceMatch}%</div>
                    <div className="text-xs text-muted-foreground mt-1">Experience Match</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-primary">{candidate.matchScore.educationMatch}%</div>
                    <div className="text-xs text-muted-foreground mt-1">Education Match</div>
                  </div>
                </div>

                {/* Strengths */}
                {candidate.matchScore.breakdown.strengths.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2 text-green-700">Strengths</h4>
                    <ul className="space-y-1">
                      {candidate.matchScore.breakdown.strengths.map((strength: string, i: number) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-green-600 mt-0.5">•</span>
                          <span>{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Concerns */}
                {candidate.matchScore.breakdown.concerns.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2 text-amber-700">Areas for Review</h4>
                    <ul className="space-y-1">
                      {candidate.matchScore.breakdown.concerns.map((concern: string, i: number) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-amber-600 mt-0.5">•</span>
                          <span>{concern}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Skills */}
          {candidate.parsed?.skills && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {candidate.parsed.skills.map((skill: string) => (
                  <Badge
                    key={skill}
                    variant={
                      candidate.matchScore.breakdown.matchedSkills.includes(skill.toLowerCase())
                        ? "default"
                        : "secondary"
                    }
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Cover Letter */}
          {candidate.coverLetter && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Cover Letter</h3>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm whitespace-pre-wrap">{candidate.coverLetter}</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
