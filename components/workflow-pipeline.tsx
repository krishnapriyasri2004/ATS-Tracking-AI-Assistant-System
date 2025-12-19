"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { workflowStages, getStageColor, type WorkflowStage } from "@/lib/workflow"

interface WorkflowPipelineProps {
  applications: any[]
  onStageClick?: (stage: WorkflowStage) => void
}

export function WorkflowPipeline({ applications, onStageClick }: WorkflowPipelineProps) {
  const stageCounts = workflowStages.reduce(
    (acc, stage) => {
      acc[stage] = applications.filter((app) => app.stage === stage).length
      return acc
    },
    {} as Record<WorkflowStage, number>,
  )

  const rejectedCount = applications.filter((app) => app.stage === "Rejected").length

  return (
    <Card>
      <CardContent className="pt-6">
        <h3 className="text-lg font-semibold mb-4">Hiring Pipeline</h3>

        <div className="space-y-3">
          {/* Main stages */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {workflowStages.map((stage) => (
              <button
                key={stage}
                onClick={() => onStageClick?.(stage)}
                className="text-left p-3 rounded-lg border hover:border-primary transition-colors"
              >
                <div className="text-2xl font-bold mb-1">{stageCounts[stage]}</div>
                <Badge className={getStageColor(stage)} variant="outline">
                  {stage}
                </Badge>
              </button>
            ))}
          </div>

          {/* Rejected section */}
          {rejectedCount > 0 && (
            <button
              onClick={() => onStageClick?.("Rejected")}
              className="w-full text-left p-3 rounded-lg border hover:border-primary transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold mb-1">{rejectedCount}</div>
                  <Badge className={getStageColor("Rejected")} variant="outline">
                    Rejected
                  </Badge>
                </div>
              </div>
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
