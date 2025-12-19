// MCQ Round Management and Scoring System

export interface MCQQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  category: "technical" | "problem-solving" | "system-design"
  difficulty: "easy" | "medium" | "hard"
}

export interface MCQAttempt {
  questionId: string
  selectedAnswer: number
  correctAnswer: number
  isCorrect: boolean
  timeTaken: number // in seconds
}

export interface MCQResult {
  candidateId: string
  attempts: MCQAttempt[]
  score: number // 0-100
  categoryBreakdown: {
    technical: number
    problemSolving: number
    systemDesign: number
  }
  totalTimeTaken: number
  completedAt: string
}

// Sample MCQ question bank for technical assessment
export const mcqQuestionBank: MCQQuestion[] = [
  {
    id: "q1",
    question: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n^2)", "O(1)"],
    correctAnswer: 1,
    category: "technical",
    difficulty: "easy",
  },
  {
    id: "q2",
    question: "Which HTTP method is idempotent?",
    options: ["POST", "PUT", "PATCH", "None of the above"],
    correctAnswer: 1,
    category: "technical",
    difficulty: "medium",
  },
  {
    id: "q3",
    question: "What does REST stand for?",
    options: [
      "Remote Execution State Transfer",
      "Representational State Transfer",
      "Resource Execution Standard Template",
      "Remote State Template",
    ],
    correctAnswer: 1,
    category: "technical",
    difficulty: "easy",
  },
  {
    id: "q4",
    question: "Which data structure uses LIFO (Last In First Out)?",
    options: ["Queue", "Stack", "Heap", "Tree"],
    correctAnswer: 1,
    category: "technical",
    difficulty: "easy",
  },
  {
    id: "q5",
    question: "What is the purpose of a primary key in a database?",
    options: ["To encrypt data", "To uniquely identify each record", "To sort records", "To create backups"],
    correctAnswer: 1,
    category: "technical",
    difficulty: "medium",
  },
  {
    id: "q6",
    question: "You need to design a system that handles 1M requests per second. Which approach is most suitable?",
    options: [
      "Single monolithic server",
      "Load balanced microservices with caching",
      "Serverless functions only",
      "Direct database queries",
    ],
    correctAnswer: 1,
    category: "system-design",
    difficulty: "hard",
  },
  {
    id: "q7",
    question: "What is the best way to prevent SQL injection?",
    options: ["Use string concatenation", "Use parameterized queries", "Disable database logging", "Use MD5 hashing"],
    correctAnswer: 1,
    category: "technical",
    difficulty: "medium",
  },
  {
    id: "q8",
    question: "Which algorithm is most efficient for sorting large datasets?",
    options: ["Bubble Sort", "Merge Sort", "Selection Sort", "Insertion Sort"],
    correctAnswer: 1,
    category: "problem-solving",
    difficulty: "medium",
  },
  {
    id: "q9",
    question: "What does 'eventual consistency' mean in distributed systems?",
    options: [
      "Data is never consistent",
      "Data becomes consistent immediately",
      "Data becomes consistent over time",
      "Data consistency is not guaranteed",
    ],
    correctAnswer: 2,
    category: "system-design",
    difficulty: "hard",
  },
  {
    id: "q10",
    question: "What is the main advantage of using TypeScript over JavaScript?",
    options: ["Faster execution speed", "Static type checking", "Smaller file size", "Better browser compatibility"],
    correctAnswer: 1,
    category: "technical",
    difficulty: "easy",
  },
]

// Generate a random set of questions for a candidate
export function generateMCQTest(count = 10): MCQQuestion[] {
  const shuffled = [...mcqQuestionBank].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(count, mcqQuestionBank.length))
}

// Calculate MCQ score based on attempts
export function calculateMCQScore(attempts: MCQAttempt[]): MCQResult["score"] {
  if (attempts.length === 0) return 0

  const correctAnswers = attempts.filter((a) => a.isCorrect).length
  const totalQuestions = attempts.length

  // Base score from correct answers
  const baseScore = (correctAnswers / totalQuestions) * 100

  // Apply difficulty weighting (optional enhancement)
  return Math.round(baseScore)
}

// Calculate category breakdown
export function calculateCategoryBreakdown(
  attempts: MCQAttempt[],
  questions: MCQQuestion[],
): MCQResult["categoryBreakdown"] {
  const categories = {
    technical: { correct: 0, total: 0 },
    problemSolving: { correct: 0, total: 0 },
    systemDesign: { correct: 0, total: 0 },
  }

  attempts.forEach((attempt) => {
    const question = questions.find((q) => q.id === attempt.questionId)
    if (!question) return

    const categoryKey =
      question.category === "problem-solving"
        ? "problemSolving"
        : question.category === "system-design"
          ? "systemDesign"
          : "technical"

    categories[categoryKey].total++
    if (attempt.isCorrect) {
      categories[categoryKey].correct++
    }
  })

  return {
    technical:
      categories.technical.total > 0
        ? Math.round((categories.technical.correct / categories.technical.total) * 100)
        : 0,
    problemSolving:
      categories.problemSolving.total > 0
        ? Math.round((categories.problemSolving.correct / categories.problemSolving.total) * 100)
        : 0,
    systemDesign:
      categories.systemDesign.total > 0
        ? Math.round((categories.systemDesign.correct / categories.systemDesign.total) * 100)
        : 0,
  }
}

// Process MCQ result for a candidate
export function processMCQResult(candidateId: string, attempts: MCQAttempt[], questions: MCQQuestion[]): MCQResult {
  const score = calculateMCQScore(attempts)
  const categoryBreakdown = calculateCategoryBreakdown(attempts, questions)
  const totalTimeTaken = attempts.reduce((sum, a) => sum + a.timeTaken, 0)

  return {
    candidateId,
    attempts,
    score,
    categoryBreakdown,
    totalTimeTaken,
    completedAt: new Date().toISOString(),
  }
}

// Calculate final ranking score combining resume match and MCQ score
export function calculateFinalScore(resumeScore: number, mcqScore: number): number {
  // Weighted average: 60% resume match + 40% MCQ score
  const finalScore = resumeScore * 0.6 + mcqScore * 0.4
  return Math.round(finalScore)
}

// Simulate MCQ completion for demo purposes
export function simulateMCQCompletion(questions: MCQQuestion[]): MCQAttempt[] {
  return questions.map((question) => {
    // Simulate realistic performance (70-90% accuracy)
    const isCorrect = Math.random() > 0.2 // 80% chance of correct answer
    const timeTaken = Math.floor(Math.random() * 60) + 30 // 30-90 seconds per question

    return {
      questionId: question.id,
      selectedAnswer: isCorrect ? question.correctAnswer : (question.correctAnswer + 1) % question.options.length,
      correctAnswer: question.correctAnswer,
      isCorrect,
      timeTaken,
    }
  })
}
