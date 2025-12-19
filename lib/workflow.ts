// Workflow management system

export type WorkflowStage =
  | "Applied"
  | "Screening"
  | "Shortlisted"
  | "Invited_MCQs"
  | "Completed_MCQs"
  | "Final_Ranked"
  | "Rejected"

export interface StageTransition {
  from: WorkflowStage
  to: WorkflowStage
  timestamp: string
  notes?: string
}

export const workflowStages: WorkflowStage[] = [
  "Applied",
  "Screening",
  "Shortlisted",
  "Invited_MCQs",
  "Completed_MCQs",
  "Final_Ranked",
]

export function getNextStages(currentStage: WorkflowStage): WorkflowStage[] {
  const stageIndex = workflowStages.indexOf(currentStage)

  if (currentStage === "Final_Ranked" || currentStage === "Rejected") {
    return []
  }

  const nextStages: WorkflowStage[] = []

  // Can move to next stage
  if (stageIndex < workflowStages.length - 1) {
    nextStages.push(workflowStages[stageIndex + 1])
  }

  // Can always reject
  nextStages.push("Rejected")

  return nextStages
}

export function getStageColor(stage: WorkflowStage): string {
  switch (stage) {
    case "Applied":
      return "bg-blue-100 text-blue-800 border-blue-200"
    case "Screening":
      return "bg-purple-100 text-purple-800 border-purple-200"
    case "Shortlisted":
      return "bg-teal-100 text-teal-800 border-teal-200"
    case "Invited_MCQs":
      return "bg-indigo-100 text-indigo-800 border-indigo-200"
    case "Completed_MCQs":
      return "bg-pink-100 text-pink-800 border-pink-200"
    case "Final_Ranked":
      return "bg-lime-100 text-lime-800 border-lime-200"
    case "Rejected":
      return "bg-red-100 text-red-800 border-red-200"
    default:
      return "bg-gray-100 text-gray-800 border-gray-200"
  }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-600 font-semibold"
  if (score >= 60) return "text-amber-600 font-semibold"
  return "text-red-600 font-semibold"
}

export function getScoreBadgeColor(score: number): string {
  if (score >= 80) return "bg-green-100 text-green-800 border-green-200"
  if (score >= 60) return "bg-amber-100 text-amber-800 border-amber-200"
  return "bg-red-100 text-red-800 border-red-200"
}

export function getWorkflowStages() {
  return [
    {
      name: "Applied",
      description: "Application received and under initial review",
    },
    {
      name: "Screening",
      description: "Resume being analyzed by our AI matching system",
    },
    {
      name: "Phone Screen",
      description: "Selected candidates invited for phone screening",
    },
    {
      name: "Technical Interview",
      description: "Technical assessment and interviews",
    },
    {
      name: "Final Interview",
      description: "Final round interviews with team leads",
    },
    {
      name: "Offer",
      description: "Offer extended to candidate",
    },
  ]
}
