import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { agileApi } from '@/services/agile-api.js'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { QueryState } from '@/components/management/common.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Avatar } from '@/components/ui/avatar.jsx'
import {
  useAgileContext,
  useAgileItem,
  useAgileList,
  useRefreshAgile,
  workStatuses,
} from '@/components/agile/hooks.js'
import { StoryDialog, EditAgileDialog } from '@/components/agile/item-dialogs.jsx'

function SprintPlan({ projectId, context, detail, query }) {
  const [baseline, setBaseline] = useState(detail)
  const [selected, setSelected] = useState(detail.stories.map((story) => story.id))
  const [search, setSearch] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [allow, setAllow] = useState(false)
  const [activeConfirm, setActiveConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [storyId, setStoryId] = useState(null)
  const [taskStoryId, setTaskStoryId] = useState(null)
  const backlog = useAgileList(projectId, 'stories', { unplannedOnly: true, manualOrder: true })
  const refresh = useRefreshAgile(projectId)
  const sprint = baseline.sprint
  const items = [
    ...new Map(
      [
        ...baseline.stories,
        ...detail.stories,
        ...(backlog.data?.pages.flatMap((page) => page.items) || []),
      ].map((story) => [story.id, story]),
    ).values(),
  ]
  const planned = items.filter((story) => selected.includes(story.id))
  const available = items.filter(
    (story) =>
      !selected.includes(story.id) &&
      story.status !== 'Done' &&
      `${story.title} ${story.description}`.toLowerCase().includes(search.toLowerCase()),
  )
  const points = planned.reduce((sum, story) => sum + (story.storyPoints ?? 0), 0)
  const changed =
    selected.length !== baseline.stories.length ||
    baseline.stories.some((story) => !selected.includes(story.id))
  const stale = detail.sprint.version !== sprint.version
  const writable = context.canMaintain && sprint.status !== 'Completed'
  const reset = () => {
    setBaseline(detail)
    setSelected(detail.stories.map((story) => story.id))
    setError('')
  }
  const save = async () => {
    setBusy(true)
    setError('')
    try {
      const saved = await agileApi.plan(projectId, sprint.id, {
        storyIds: selected,
        expectedVersion: sprint.version,
        confirmChanges: true,
        allowOverCapacity: allow,
        confirmActiveChanges: activeConfirm,
      })
      setBaseline(saved)
      setSelected(saved.stories.map((story) => story.id))
      setConfirming(false)
      await refresh()
      toast.success('Sprint plan saved.')
    } catch (reason) {
      setError(reason.message)
      await query.refetch()
    } finally {
      setBusy(false)
    }
  }
  const storyCard = (story, isSelected) => (
    <li key={story.id} className="rounded-xl border bg-background p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-semibold">{story.title}</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge variant="outline">{story.storyPoints ?? 'Unestimated'} points</Badge>
            <Badge variant="outline">{story.priority}</Badge>
            <Badge variant="outline">{workStatuses[story.status]}</Badge>
            <Badge variant={story.isRefined ? 'success' : 'warning'}>
              {story.isRefined ? 'Ready' : 'Needs refinement'}
            </Badge>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <Avatar
              name={story.assigneeName || 'Unassigned'}
              src={story.assigneeImageUrl}
              className="size-6"
            />
            {story.assigneeName || 'Unassigned'}
          </div>
        </div>
        {writable && (
          <Button
            variant="outline"
            size="sm"
            disabled={
              stale || (isSelected && sprint.status === 'Active' && story.status === 'Done')
            }
            aria-label={`${isSelected ? 'Remove' : 'Select'} ${story.title}`}
            onClick={() =>
              setSelected((ids) =>
                isSelected ? ids.filter((id) => id !== story.id) : [...ids, story.id],
              )
            }
          >
            {isSelected ? 'Remove' : 'Select'}
          </Button>
        )}
      </div>
    </li>
  )
  return (
    <>
      {storyId && (
        <StoryDialog
          projectId={projectId}
          storyId={storyId}
          context={context}
          onClose={() => setStoryId(null)}
          onCreateTask={setTaskStoryId}
        />
      )}
      {taskStoryId && (
        <EditAgileDialog
          projectId={projectId}
          kind="tasks"
          context={context}
          defaultStoryId={taskStoryId}
          onClose={() => setTaskStoryId(null)}
        />
      )}
      <PageHeader
        eyebrow={context.projectName}
        title={`Plan ${sprint.name}`}
        description="Select work locally, review capacity, then confirm the sprint scope."
        actions={
          <Button asChild variant="outline">
            <Link to={`/app/projects/${projectId}/sprints`}>All sprints</Link>
          </Button>
        }
      />
      <Card className="mb-6 p-5">
        <div className="flex flex-wrap justify-between gap-4">
          <div>
            <Badge variant="outline">{sprint.status}</Badge>
            <h2 className="mt-3 text-sm font-semibold">Sprint goal</h2>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">
              {sprint.goal || 'Set a goal from Edit sprint before starting.'}
            </p>
          </div>
          <div className="text-sm">
            <p>
              <strong data-testid="planned-points">{points}</strong> / {sprint.capacity} story
              points
            </p>
            <p className="mt-1 text-muted-foreground">{selected.length} selected stories</p>
          </div>
        </div>
        {points > sprint.capacity && (
          <p role="status" className="mt-4 rounded-lg bg-warning/10 p-3 text-sm text-warning">
            Planned work exceeds capacity by {points - sprint.capacity} points. Review the scope or
            explicitly approve the excess.
          </p>
        )}
        {planned.some((story) => story.storyPoints === null) && (
          <p className="mt-3 text-sm text-warning">
            Unestimated stories count as zero points. Refine estimates before starting.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {planned.map((story) => (
            <Button key={story.id} variant="outline" size="sm" onClick={() => setStoryId(story.id)}>
              Open {story.title}
            </Button>
          ))}
        </div>
      </Card>
      {stale && (
        <div role="alert" className="mb-5 rounded-lg border border-warning p-4 text-sm">
          This sprint changed while you were planning. Review the latest scope before saving.
          <Button variant="outline" className="ml-3" onClick={reset}>
            Load latest plan
          </Button>
        </div>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">Available backlog</h2>
          <Input
            className="mt-4"
            aria-label="Search planning backlog"
            placeholder="Search available stories"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <QueryState query={backlog}>
            <ul className="mt-4 space-y-3">{available.map((story) => storyCard(story, false))}</ul>
            {!available.length && (
              <p className="py-6 text-sm text-muted-foreground">
                No available stories match this view.
              </p>
            )}
            {backlog.hasNextPage && (
              <Button
                variant="outline"
                className="mt-4"
                loading={backlog.isFetchingNextPage}
                onClick={() => backlog.fetchNextPage()}
              >
                Load more stories
              </Button>
            )}
          </QueryState>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Selected sprint items</h2>
          <ul className="mt-4 space-y-3">{planned.map((story) => storyCard(story, true))}</ul>
          {!planned.length && (
            <p className="py-6 text-sm text-muted-foreground">Choose stories from the backlog.</p>
          )}
          {writable && (
            <div className="mt-5 flex flex-wrap gap-3 border-t pt-5">
              <Button
                disabled={!changed || stale || selected.length > 1000}
                onClick={() => {
                  setConfirming(true)
                  setAllow(false)
                  setActiveConfirm(false)
                  setError('')
                }}
              >
                Review sprint plan
              </Button>
              <Button variant="outline" disabled={!changed} onClick={reset}>
                Discard changes
              </Button>
            </div>
          )}
          {!writable && (
            <p className="mt-5 text-xs text-muted-foreground">
              Completed sprints and read-only roles cannot change scope.
            </p>
          )}
        </Card>
      </div>
      {confirming && (
        <Modal
          open
          title="Confirm sprint plan"
          description="These scope changes will be saved to the project."
          onOpenChange={(open) => {
            if (!open && !busy) setConfirming(false)
          }}
        >
          <p className="text-sm">
            Save {selected.length} stories and {points} points in {sprint.name}? Capacity is{' '}
            {sprint.capacity} points.
          </p>
          {points > sprint.capacity && (
            <label className="flex gap-3 text-sm">
              <input
                type="checkbox"
                checked={allow}
                onChange={(event) => setAllow(event.target.checked)}
              />
              I approve planning above sprint capacity.
            </label>
          )}
          {sprint.status === 'Active' && (
            <label className="flex gap-3 text-sm">
              <input
                type="checkbox"
                checked={activeConfirm}
                onChange={(event) => setActiveConfirm(event.target.checked)}
              />
              I confirm changes to the active sprint scope.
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
              stale ||
              (points > sprint.capacity && !allow) ||
              (sprint.status === 'Active' && !activeConfirm)
            }
            onClick={save}
          >
            Confirm and save plan
          </Button>
        </Modal>
      )}
    </>
  )
}
export default function PlanningPage() {
  const { projectId, sprintId } = useParams()
  const context = useAgileContext(projectId)
  const query = useAgileItem(projectId, 'sprints', sprintId)
  return (
    <PageContainer>
      <QueryState query={context}>
        <QueryState query={query}>
          {context.data && query.data && (
            <SprintPlan
              key={sprintId}
              projectId={projectId}
              context={context.data}
              detail={query.data}
              query={query}
            />
          )}
        </QueryState>
      </QueryState>
    </PageContainer>
  )
}
