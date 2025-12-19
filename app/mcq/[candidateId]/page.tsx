"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { generateMCQTest, processMCQResult, type MCQQuestion, type MCQAttempt } from "@/lib/mcq-engine"
import { Clock, CheckCircle2 } from "lucide-react"

export default function MCQTestPage() {
  const params = useParams()
  const router = useRouter()
  const candidateId = params.candidateId as string

  const [candidate, setCandidate] = useState<any>(null)
  const [questions, setQuestions] = useState<MCQQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [attempts, setAttempts] = useState<MCQAttempt[]>([])
  const [startTime, setStartTime] = useState<number>(Date.now())
  const [completed, setCompleted] = useState(false)
  const [result, setResult] = useState<any>(null)

  useEffect(() => {
    // Load candidate data
    const applications = JSON.parse(localStorage.getItem("applications") || "[]")
    const found = applications.find((app: any) => app.id === candidateId)

    if (!found) {
      router.push("/dashboard")
      return
    }

    if (found.mcqCompleted) {
      router.push(`/status/${candidateId}`)
      return
    }

    setCandidate(found)

    // Generate MCQ test
    const testQuestions = generateMCQTest(10)
    setQuestions(testQuestions)
  }, [candidateId, router])

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
  }

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return

    const currentQuestion = questions[currentQuestionIndex]
    const timeTaken = Math.floor((Date.now() - startTime) / 1000)

    const attempt: MCQAttempt = {
      questionId: currentQuestion.id,
      selectedAnswer,
      correctAnswer: currentQuestion.correctAnswer,
      isCorrect: selectedAnswer === currentQuestion.correctAnswer,
      timeTaken,
    }

    const newAttempts = [...attempts, attempt]
    setAttempts(newAttempts)

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedAnswer(null)
      setStartTime(Date.now())
    } else {
      // Test completed
      const mcqResult = processMCQResult(candidateId, newAttempts, questions)
      setResult(mcqResult)
      setCompleted(true)

      const applications = JSON.parse(localStorage.getItem("applications") || "[]")
      const updated = applications.map((app: any) => {
        if (app.id === candidateId) {
          // Calculate final score: 60% resume + 40% MCQ
          const resumeScore = app.score || 0
          const mcqScore = mcqResult.score
          const finalScore = Math.round(resumeScore * 0.6 + mcqScore * 0.4)

          return {
            ...app,
            stage: "Technical Interview",
            mcqScore,
            mcqCompleted: true,
            finalScore,
            mcqResult,
            workflowHistory: [
              ...(app.workflowHistory || []),
              {
                stage: "Technical Interview",
                timestamp: new Date().toISOString(),
                notes: `MCQ completed with score ${mcqScore}%. Final score: ${finalScore}%`,
              },
            ],
          }
        }
        return app
      })
      localStorage.setItem("applications", JSON.stringify(updated))
    }
  }

  if (!candidate || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <p className="text-lg text-muted-foreground">Loading assessment...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (completed && result) {
    return (
      <div className="min-h-screen bg-background py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
                <CardTitle className="text-2xl">Assessment Completed!</CardTitle>
              </div>
              <CardDescription>Thank you for completing the technical assessment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center py-6">
                <div className="text-6xl font-bold text-primary mb-2">{result.score}%</div>
                <p className="text-lg text-muted-foreground">Overall Score</p>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Performance Breakdown</h3>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">Technical Knowledge</span>
                      <span className="text-sm font-semibold">{result.categoryBreakdown.technical}%</span>
                    </div>
                    <Progress value={result.categoryBreakdown.technical} />
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">Problem Solving</span>
                      <span className="text-sm font-semibold">{result.categoryBreakdown.problemSolving}%</span>
                    </div>
                    <Progress value={result.categoryBreakdown.problemSolving} />
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">System Design</span>
                      <span className="text-sm font-semibold">{result.categoryBreakdown.systemDesign}%</span>
                    </div>
                    <Progress value={result.categoryBreakdown.systemDesign} />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>
                  Total time: {Math.floor(result.totalTimeTaken / 60)} minutes {result.totalTimeTaken % 60} seconds
                </span>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground text-center">
                  We'll review your results and get back to you soon. Thank you for your interest in joining our team!
                </p>
              </div>

              <Button onClick={() => router.push(`/status/${candidateId}`)} className="w-full">
                View Application Status
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-2xl font-bold">Technical Assessment</h1>
            <Badge variant="outline">
              Question {currentQuestionIndex + 1} of {questions.length}
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-xl mb-2">{currentQuestion.question}</CardTitle>
                <div className="flex gap-2">
                  <Badge variant="secondary" className="capitalize">
                    {currentQuestion.category.replace("-", " ")}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={
                      currentQuestion.difficulty === "hard"
                        ? "border-red-500 text-red-700"
                        : currentQuestion.difficulty === "medium"
                          ? "border-amber-500 text-amber-700"
                          : "border-green-500 text-green-700"
                    }
                  >
                    {currentQuestion.difficulty}
                  </Badge>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={selectedAnswer?.toString()}
              onValueChange={(v) => handleAnswerSelect(Number.parseInt(v))}
            >
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <div
                    key={index}
                    className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-colors cursor-pointer ${
                      selectedAnswer === index ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => handleAnswerSelect(index)}
                  >
                    <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>

            <div className="mt-6 flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                {attempts.length} answered • {questions.length - attempts.length - 1} remaining
              </div>
              <Button onClick={handleNextQuestion} disabled={selectedAnswer === null} size="lg">
                {currentQuestionIndex < questions.length - 1 ? "Next Question" : "Submit Assessment"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
