import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, CheckCircle2, Layers3, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { agileApi } from '@/services/agile-api.js'
import { PageContainer, PageHeader, Section } from '@/components/common/page.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { QueryState, DeletionDialog } from '@/components/management/common.jsx'
import { nativeSelectClass, dateLabel } from '@/components/management/hooks.js'
import { Card } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Avatar } from '@/components/ui/avatar.jsx'
import { Input } from '@/components/ui/input.jsx'
import {
  useAgileContext,
  useAgileItem,
  useAgileList,
  useRefreshAgile,
  priorities,
  workStatuses,
} from '@/components/agile/hooks.js'
import { EditAgileDialog, StoryDialog } from '@/components/agile/item-dialogs.jsx'

function EpicDialog({ projectId, epicId, context, onClose, onStories }) {
  const query = useAgileItem(projectId, 'epics', epicId)
  const refresh = useRefreshAgile(projectId)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const epic = query.data
  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={epic?.title || 'Epic details'}
      description="Epic scope, dates and progress."
    >
      <QueryState query={query}>
        {epic && (
          <>
            <Badge variant="outline">{epic.status}</Badge>
            <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
              {epic.description || 'No description yet.'}
            </p>
            <p className="text-sm">
              {epic.completedStories}/{epic.totalStories} stories done · {epic.storyPoints} known
              story points
            </p>
            <progress
              aria-label="Epic progress"
              max={epic.totalStories || 1}
              value={epic.completedStories}
              className="h-2 w-full accent-primary"
            />
            <p className="text-xs text-muted-foreground">
              {dateLabel(epic.startDate)} → {dateLabel(epic.targetDate)}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  onStories(epicId)
                  onClose()
                }}
              >
                View stories
              </Button>
              {context.canMaintain && (
                <>
                  <Button onClick={() => setEditing(true)}>Edit epic</Button>
                  <Button variant="destructive" onClick={() => setDeleting(true)}>
                    Delete epic
                  </Button>
                </>
              )}
            </div>
            {editing && (
              <EditAgileDialog
                projectId={projectId}
                kind="epics"
                item={epic}
                context={context}
                onClose={() => setEditing(false)}
              />
            )}
            {deleting && (
              <DeletionDialog
                kind="epic"
                resource={{ name: epic.title }}
                onClose={() => setDeleting(false)}
                onDelete={async (confirmationName) => {
                  await agileApi.remove(projectId, 'epics', epicId, {
                    confirmationName,
                    expectedVersion: epic.version,
                  })
                  onClose()
                  await refresh()
                }}
              />
            )}
          </>
        )}
      </QueryState>
    </Modal>
  )
}
export default function BacklogPage() {
  const { projectId } = useParams()
  const [params] = useSearchParams()
  const context = useAgileContext(projectId)
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('')
  const [status, setStatus] = useState('')
  const [epicId, setEpicId] = useState(params.get('epicId') || '')
  const [refinement, setRefinement] = useState('')
  const [includePlanned, setIncludePlanned] = useState(false)
  const [manual, setManual] = useState(false)
  const [grouped, setGrouped] = useState(true)
  const [creating, setCreating] = useState(null)
  const [storyId, setStoryId] = useState(null)
  const [selectedEpic, setSelectedEpic] = useState(null)
  const [defaultStoryId, setDefaultStoryId] = useState(null)
  const [ordering, setOrdering] = useState(false)
  const refresh = useRefreshAgile(projectId)
  const query = useAgileList(projectId, 'stories', {
    unplannedOnly: !includePlanned,
    search,
    priority,
    status,
    epicId,
    refined: refinement === '' ? null : refinement === 'Ready',
    manualOrder: manual,
  })
  const stories = query.data?.pages.flatMap((page) => page.items) || []
  const canOrder =
    context.data?.canContribute &&
    manual &&
    !includePlanned &&
    !grouped &&
    !search &&
    !priority &&
    !status &&
    !epicId &&
    !refinement &&
    !query.hasNextPage
  const groups = grouped
    ? Object.entries(
        stories.reduce((result, story) => {
          const key = story.epicTitle || 'No epic'
          ;(result[key] ||= []).push(story)
          return result
        }, {}),
      )
    : [['All stories', stories]]
  const reorder = async (from, to) => {
    if (!canOrder || ordering || to < 0 || to >= stories.length) return
    const ids = stories.map((story) => story.id)
    const [moved] = ids.splice(from, 1)
    ids.splice(to, 0, moved)
    setOrdering(true)
    try {
      await agileApi.order(projectId, ids, context.data.version)
      await refresh()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setOrdering(false)
    }
  }
  return (
    <PageContainer>
      <QueryState query={context}>
        {context.data && (
          <>
            <PageHeader
              eyebrow={context.data.projectName}
              title="Product backlog"
              description="Shape requirements, refine acceptance criteria and make work ready for a sprint."
              actions={
                <>
                  {context.data.canMaintain && (
                    <Button variant="outline" onClick={() => setCreating('epics')}>
                      <Layers3 />
                      Create epic
                    </Button>
                  )}
                  {context.data.canContribute && (
                    <Button onClick={() => setCreating('stories')}>
                      <Plus />
                      Create story
                    </Button>
                  )}
                </>
              }
            />
            <Section title="Epics">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {context.data.epics.map((epic) => (
                  <button
                    key={epic.id}
                    type="button"
                    onClick={() => setSelectedEpic(epic.id)}
                    className="min-w-0 rounded-xl border bg-card p-4 text-left outline-none hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold">{epic.title}</p>
                      <Badge variant="outline">{epic.status}</Badge>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                      {epic.completedStories}/{epic.totalStories} stories done
                    </p>
                    <progress
                      aria-label={`${epic.title} progress`}
                      max={epic.totalStories || 1}
                      value={epic.completedStories}
                      className="mt-2 h-1.5 w-full accent-primary"
                    />
                  </button>
                ))}
              </div>
              {!context.data.epics.length && (
                <p className="text-sm text-muted-foreground">
                  No epics yet. Stories can also remain independent.
                </p>
              )}
            </Section>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Input
                aria-label="Search backlog"
                placeholder="Search stories…"
                value={search}
                maxLength={200}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                aria-label="Backlog priority"
                className={nativeSelectClass}
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="">All priorities</option>
                {priorities.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
              <select
                aria-label="Backlog status"
                className={nativeSelectClass}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">Open stories</option>
                {Object.entries(workStatuses).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                aria-label="Backlog epic"
                className={nativeSelectClass}
                value={epicId}
                onChange={(e) => setEpicId(e.target.value)}
              >
                <option value="">All epics</option>
                {context.data.epics.map((epic) => (
                  <option key={epic.id} value={epic.id}>
                    {epic.title}
                  </option>
                ))}
              </select>
              <select
                aria-label="Refinement filter"
                className={nativeSelectClass}
                value={refinement}
                onChange={(e) => setRefinement(e.target.value)}
              >
                <option value="">All refinement stages</option>
                <option>Ready</option>
                <option value="Draft">Needs refinement</option>
              </select>
              <select
                aria-label="Backlog sort"
                className={nativeSelectClass}
                value={manual ? 'Manual' : 'Priority'}
                onChange={(e) => setManual(e.target.value === 'Manual')}
              >
                <option value="Priority">Priority first</option>
                <option value="Manual">Manual order</option>
              </select>
            </div>
            <label className="my-5 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={grouped}
                onChange={(e) => setGrouped(e.target.checked)}
              />
              Group by epic
            </label>
            <label className="mb-5 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={includePlanned}
                onChange={(event) => setIncludePlanned(event.target.checked)}
              />
              Include stories assigned to sprints
            </label>
            <QueryState query={query}>
              {stories.length ? (
                <div className="space-y-6">
                  {groups.map(([name, items]) => (
                    <section key={name} aria-label={name}>
                      <h2 className="mb-3 text-sm font-semibold">{name}</h2>
                      <div className="space-y-3">
                        {items.map((story) => (
                          <Card
                            key={story.id}
                            className="flex flex-wrap items-center justify-between gap-3 p-4"
                            draggable={!!canOrder && !ordering}
                            onDragStart={(event) =>
                              event.dataTransfer.setData('text/plain', story.id)
                            }
                            onDragOver={(event) => {
                              if (canOrder) event.preventDefault()
                            }}
                            onDrop={(event) => {
                              event.preventDefault()
                              const from = stories.findIndex(
                                (item) => item.id === event.dataTransfer.getData('text/plain'),
                              )
                              if (from >= 0) reorder(from, stories.indexOf(story))
                            }}
                          >
                            <div className="min-w-0 flex-1">
                              <button
                                type="button"
                                className="text-left text-sm font-semibold hover:text-primary"
                                onClick={() => setStoryId(story.id)}
                              >
                                {story.title}
                              </button>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <Badge variant="outline">{story.priority}</Badge>
                                <Badge variant="outline">{workStatuses[story.status]}</Badge>
                                <Badge variant={story.isRefined ? 'success' : 'warning'}>
                                  <CheckCircle2 className="size-3" />
                                  {story.isRefined ? 'Ready' : 'Refine'}
                                </Badge>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-muted-foreground">
                                {story.storyPoints ?? '—'} points
                              </span>
                              <Avatar
                                name={story.assigneeName || 'Unassigned'}
                                src={story.assigneeImageUrl}
                              />
                              {canOrder && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Move ${story.title} up`}
                                    disabled={ordering || stories.indexOf(story) === 0}
                                    onClick={() =>
                                      reorder(stories.indexOf(story), stories.indexOf(story) - 1)
                                    }
                                  >
                                    <ArrowUp />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Move ${story.title} down`}
                                    disabled={
                                      ordering || stories.indexOf(story) === stories.length - 1
                                    }
                                    onClick={() =>
                                      reorder(stories.indexOf(story), stories.indexOf(story) + 1)
                                    }
                                  >
                                    <ArrowDown />
                                  </Button>
                                </>
                              )}
                            </div>
                          </Card>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center text-sm text-muted-foreground">
                  No stories match this backlog view.
                </Card>
              )}
              {query.hasNextPage && (
                <Button
                  variant="outline"
                  loading={query.isFetchingNextPage}
                  className="mt-5"
                  onClick={() => query.fetchNextPage()}
                >
                  Load more stories
                </Button>
              )}
              <p className="mt-4 text-xs text-muted-foreground">
                Showing {stories.length} of {query.data?.pages[0]?.totalCount || 0} stories. Manual
                ordering requires the complete, unfiltered, ungrouped open backlog.
              </p>
            </QueryState>
            {creating && (
              <EditAgileDialog
                projectId={projectId}
                kind={creating}
                context={context.data}
                defaultStoryId={defaultStoryId}
                onClose={() => {
                  setCreating(null)
                  setDefaultStoryId(null)
                }}
              />
            )}
            {storyId && (
              <StoryDialog
                projectId={projectId}
                storyId={storyId}
                context={context.data}
                onClose={() => setStoryId(null)}
                onCreateTask={(id) => {
                  setDefaultStoryId(id)
                  setCreating('tasks')
                }}
              />
            )}
            {selectedEpic && (
              <EpicDialog
                projectId={projectId}
                epicId={selectedEpic}
                context={context.data}
                onClose={() => setSelectedEpic(null)}
                onStories={setEpicId}
              />
            )}
          </>
        )}
      </QueryState>
    </PageContainer>
  )
}
