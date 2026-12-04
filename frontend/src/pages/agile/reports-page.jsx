import { useParams } from 'react-router-dom'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { QueryState } from '@/components/management/common.jsx'
import { Card } from '@/components/ui/card.jsx'
import { useAgileContext } from '@/components/agile/hooks.js'

export default function ReportsPage() {
  const { projectId } = useParams()
  const query = useAgileContext(projectId)
  const reports = query.data?.reports
  return (
    <PageContainer>
      <QueryState query={query}>
        {reports && (
          <>
            <PageHeader
              eyebrow={query.data.projectName}
              title="Agile reports"
              description="Current work totals and estimates from the project records."
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ['Total stories', reports.totalStories],
                ['Completed stories', reports.completedStories],
                ['Open tasks', reports.openTasks],
                ['Completed tasks', reports.completedTasks],
                ['Known story points', reports.totalStoryPoints],
                ['Remaining known points', reports.remainingStoryPoints],
                ['Estimated hours', reports.estimatedHours],
                ['Actual hours', reports.actualHours],
                ['Remaining estimated hours', reports.remainingHours],
              ].map(([label, value]) => (
                <Card key={label} className="p-5">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="mt-3 text-3xl font-semibold">{value}</p>
                </Card>
              ))}
            </div>
            <Card className="mt-8 overflow-x-auto p-6">
              <h2 className="mb-5 font-semibold">Sprint story points</h2>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-xs text-muted-foreground">
                    <th className="pb-3">Sprint</th>
                    <th>State</th>
                    <th>Planned</th>
                    <th>Completed</th>
                    <th>Capacity</th>
                  </tr>
                </thead>
                <tbody>
                  {query.data.sprints.map((sprint) => (
                    <tr key={sprint.id} className="border-b last:border-0">
                      <td className="py-4 pr-4">{sprint.name}</td>
                      <td className="pr-4">{sprint.status}</td>
                      <td>{sprint.plannedPoints}</td>
                      <td>{sprint.completedPoints}</td>
                      <td>{sprint.capacity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!query.data.sprints.length && (
                <p className="py-5 text-sm text-muted-foreground">No sprint records yet.</p>
              )}
            </Card>
            <p className="mt-5 text-xs text-muted-foreground">
              Unestimated work contributes no invented points or hours. Completed sprint totals
              retain their completion snapshot. These are current totals, not predictive analytics.
            </p>
          </>
        )}
      </QueryState>
    </PageContainer>
  )
}
