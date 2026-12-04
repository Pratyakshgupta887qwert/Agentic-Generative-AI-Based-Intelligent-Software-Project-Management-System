import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { agileApi } from '@/services/agile-api.js'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { QueryState, DeletionDialog } from '@/components/management/common.jsx'
import { dateLabel } from '@/components/management/hooks.js'
import { Card } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { useAgileContext, useRefreshAgile } from '@/components/agile/hooks.js'
import { EditAgileDialog } from '@/components/agile/item-dialogs.jsx'

export default function SprintsPage() {
  const { projectId } = useParams()
  const context = useAgileContext(projectId)
  const refresh = useRefreshAgile(projectId)
  const [edit, setEdit] = useState(null)
  const [action, setAction] = useState(null)
  const [allow, setAllow] = useState(false)
  const [returnWork, setReturnWork] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const confirm = async () => {
    setBusy(true)
    setError('')
    try {
      if (action.kind === 'Start')
        await agileApi.start(projectId, action.sprint.id, {
          expectedVersion: action.sprint.version,
          confirmChanges: true,
          allowOverCapacity: allow,
        })
      else
        await agileApi.complete(projectId, action.sprint.id, {
          expectedVersion: action.sprint.version,
          confirmChanges: true,
          returnUnfinishedToBacklog: returnWork,
        })
      setAction(null)
      await refresh()
      toast.success('Sprint updated.')
    } catch (reason) {
      setError(reason.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <PageContainer>
      <QueryState query={context}>
        {context.data && (
          <>
            <PageHeader
              eyebrow={context.data.projectName}
              title="Sprints"
              description="Plan focused iterations, confirm scope and track real delivery."
              actions={
                context.data.canMaintain && (
                  <Button onClick={() => setEdit({})}>
                    <Plus />
                    Create sprint
                  </Button>
                )
              }
            />
            <div className="grid gap-5 lg:grid-cols-2">
              {context.data.sprints.map((sprint) => (
                <Card key={sprint.id} className="p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold">{sprint.name}</h2>
                    <Badge variant={sprint.status === 'Active' ? 'success' : 'outline'}>
                      {sprint.status}
                    </Badge>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                    {sprint.goal || 'Add a sprint goal before starting.'}
                  </p>
                  <p className="mt-4 text-xs text-muted-foreground">
                    {dateLabel(sprint.startDate)} → {dateLabel(sprint.endDate)}
                  </p>
                  <div className="mt-5 grid grid-cols-3 gap-3 border-t pt-4 text-xs">
                    <p>
                      <span className="block text-muted-foreground">Stories</span>
                      <strong>
                        {sprint.completedStories}/{sprint.totalStories}
                      </strong>
                    </p>
                    <p>
                      <span className="block text-muted-foreground">Story points</span>
                      <strong>
                        {sprint.completedPoints}/{sprint.plannedPoints}
                      </strong>
                    </p>
                    <p>
                      <span className="block text-muted-foreground">Capacity</span>
                      <strong>{sprint.capacity}</strong>
                    </p>
                  </div>
                  {sprint.plannedPoints > sprint.capacity && (
                    <p className="mt-3 text-xs text-warning">
                      Planned points exceed capacity by {sprint.plannedPoints - sprint.capacity}.
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/app/projects/${projectId}/sprints/${sprint.id}/planning`}>
                        {sprint.status === 'Completed' ? 'View sprint' : 'Plan sprint'}
                      </Link>
                    </Button>
                    {context.data.canMaintain && sprint.status !== 'Completed' && (
                      <>
                        <Button variant="outline" size="sm" onClick={() => setEdit(sprint)}>
                          Edit sprint
                        </Button>
                        {sprint.status === 'Draft' ? (
                          <>
                            <Button
                              size="sm"
                              onClick={() => {
                                setAction({ kind: 'Start', sprint })
                                setAllow(false)
                                setError('')
                              }}
                            >
                              Start sprint
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setAction({ kind: 'Delete', sprint })}
                            >
                              Delete draft sprint
                            </Button>
                          </>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => {
                              setAction({ kind: 'Complete', sprint })
                              setReturnWork(false)
                              setError('')
                            }}
                          >
                            Complete sprint
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </Card>
              ))}
            </div>
            {!context.data.sprints.length && (
              <Card className="p-8 text-center text-sm text-muted-foreground">
                No sprints yet. Kanban projects can use their board without a sprint.
              </Card>
            )}
            {edit && (
              <EditAgileDialog
                projectId={projectId}
                kind="sprints"
                item={edit.id ? edit : null}
                context={context.data}
                onClose={() => setEdit(null)}
              />
            )}
            {action?.kind === 'Delete' ? (
              <DeletionDialog
                kind="draft sprint"
                resource={{ name: action.sprint.name }}
                onClose={() => setAction(null)}
                description="Stories remain in the backlog; only the draft sprint is removed."
                onDelete={async (confirmationName) => {
                  await agileApi.remove(projectId, 'sprints', action.sprint.id, {
                    confirmationName,
                    expectedVersion: action.sprint.version,
                  })
                  await refresh()
                }}
              />
            ) : (
              action && (
                <Modal
                  open
                  onOpenChange={(open) => {
                    if (!open && !busy) setAction(null)
                  }}
                  title={`${action.kind} sprint`}
                  description={
                    action.kind === 'Start'
                      ? 'Confirm this iteration. Backlog stories move to To Do, and only one sprint can be active per project.'
                      : 'Review completed work and explicitly choose what happens to unfinished stories.'
                  }
                >
                  <p className="font-semibold">{action.sprint.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {action.sprint.plannedPoints} points · Capacity {action.sprint.capacity} ·{' '}
                    {action.sprint.completedStories}/{action.sprint.totalStories} stories done
                  </p>
                  {action.kind === 'Start' &&
                    action.sprint.plannedPoints > action.sprint.capacity && (
                      <label className="flex gap-3 text-sm text-warning">
                        <input
                          type="checkbox"
                          checked={allow}
                          onChange={(e) => setAllow(e.target.checked)}
                        />
                        I confirm work above the sprint capacity.
                      </label>
                    )}
                  {action.kind === 'Complete' &&
                    action.sprint.totalStories > action.sprint.completedStories && (
                      <label className="flex gap-3 text-sm">
                        <input
                          type="checkbox"
                          checked={returnWork}
                          onChange={(e) => setReturnWork(e.target.checked)}
                        />
                        Return {action.sprint.totalStories - action.sprint.completedStories}{' '}
                        unfinished stories to the backlog; retain their tasks and completion
                        snapshot.
                      </label>
                    )}
                  {error && (
                    <p role="alert" className="text-sm text-destructive">
                      {error}
                    </p>
                  )}
                  <Button
                    loading={busy}
                    disabled={
                      action.kind === 'Start'
                        ? action.sprint.plannedPoints > action.sprint.capacity && !allow
                        : action.sprint.totalStories > action.sprint.completedStories && !returnWork
                    }
                    onClick={confirm}
                  >
                    Confirm {action.kind.toLowerCase()}
                  </Button>
                </Modal>
              )
            )}
          </>
        )}
      </QueryState>
    </PageContainer>
  )
}
