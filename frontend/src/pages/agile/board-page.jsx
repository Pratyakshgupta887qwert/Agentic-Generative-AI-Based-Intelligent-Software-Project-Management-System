import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { MessageSquare, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { agileApi } from '@/services/agile-api.js'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { QueryState } from '@/components/management/common.jsx'
import { nativeSelectClass } from '@/components/management/hooks.js'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Avatar } from '@/components/ui/avatar.jsx'
import {
  useAgileContext,
  useAgileList,
  useRefreshAgile,
  priorities,
  workStatuses,
  nextStatuses,
} from '@/components/agile/hooks.js'
import { EditAgileDialog, TaskDialog } from '@/components/agile/item-dialogs.jsx'

export default function BoardPage() {
  const { projectId } = useParams()
  const context = useAgileContext(projectId)
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('')
  const [assigneeId, setAssignee] = useState('')
  const [sprintId, setSprint] = useState('')
  const [creating, setCreating] = useState(false)
  const [taskId, setTaskId] = useState(null)
  const [moving, setMoving] = useState(null)
  const [dragged, setDragged] = useState(null)
  const refresh = useRefreshAgile(projectId)
  const query = useAgileList(projectId, 'tasks', { search, priority, assigneeId, sprintId })
  const tasks = query.data?.pages.flatMap((page) => page.items) || []
  const move = async (task, status) => {
    if (!task.canEdit || moving || task.status === status) return
    setMoving(task.id)
    try {
      await agileApi.status(projectId, 'tasks', task.id, status, task.version)
      await refresh()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setMoving(null)
      setDragged(null)
    }
  }
  return (
    <PageContainer>
      <QueryState query={context}>
        {context.data && (
          <>
            <PageHeader
              eyebrow={context.data.projectName}
              title="Kanban board"
              description="Drag tasks one stage forward or backward. Each move is validated and saved."
              actions={
                context.data.canContribute && (
                  <Button onClick={() => setCreating(true)}>
                    <Plus />
                    Create task
                  </Button>
                )
              }
            />
            <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Input
                aria-label="Search board"
                placeholder="Search tasks…"
                maxLength={200}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                aria-label="Board priority"
                className={nativeSelectClass}
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="">All priorities</option>
                {priorities.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
              <select
                aria-label="Board assignee"
                className={nativeSelectClass}
                value={assigneeId}
                onChange={(e) => setAssignee(e.target.value)}
              >
                <option value="">All assignees</option>
                {context.data.members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.fullName}
                  </option>
                ))}
              </select>
              <select
                aria-label="Board sprint"
                className={nativeSelectClass}
                value={sprintId}
                onChange={(e) => setSprint(e.target.value)}
              >
                <option value="">All project tasks</option>
                {context.data.sprints.map((sprint) => (
                  <option key={sprint.id} value={sprint.id}>
                    {sprint.name}
                  </option>
                ))}
              </select>
            </div>
            <QueryState query={query}>
              <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-5">
                {Object.entries(workStatuses).map(([status, label]) => (
                  <section
                    key={status}
                    data-testid={`column-${status}`}
                    aria-label={`${label} column`}
                    className="min-h-64 min-w-0 rounded-xl border bg-muted/30 p-3"
                    onDragOver={(e) => {
                      if (dragged && nextStatuses[dragged.status].includes(status))
                        e.preventDefault()
                    }}
                    onDrop={(e) => {
                      e.preventDefault()
                      const task = tasks.find(
                        (item) => item.id === e.dataTransfer.getData('text/plain'),
                      )
                      if (task) move(task, status)
                    }}
                  >
                    <header className="mb-4 flex items-center justify-between gap-3">
                      <h2 className="text-sm font-semibold">{label}</h2>
                      <Badge variant="outline">
                        {tasks.filter((task) => task.status === status).length}
                      </Badge>
                    </header>
                    <div className="space-y-3">
                      {tasks
                        .filter((task) => task.status === status)
                        .map((task) => (
                          <article
                            key={task.id}
                            data-testid={`task-${task.id}`}
                            draggable={task.canEdit && !moving}
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/plain', task.id)
                              setDragged(task)
                            }}
                            onDragEnd={() => setDragged(null)}
                            className={`min-w-0 rounded-lg border bg-card p-4 shadow-xs ${moving === task.id ? 'opacity-60' : ''}`}
                          >
                            <button
                              type="button"
                              className="mb-3 break-words text-left text-sm font-semibold hover:text-primary"
                              onClick={() => setTaskId(task.id)}
                            >
                              {task.title}
                            </button>
                            {task.storyTitle && (
                              <p className="mb-3 truncate text-[10px] text-muted-foreground">
                                {task.storyTitle}
                              </p>
                            )}
                            <Badge
                              variant={
                                task.priority === 'Critical'
                                  ? 'destructive'
                                  : task.priority === 'High'
                                    ? 'warning'
                                    : 'outline'
                              }
                            >
                              {task.priority}
                            </Badge>
                            <div className="mt-4 flex items-center justify-between gap-2">
                              <Avatar
                                name={task.assigneeName || 'Unassigned'}
                                src={task.assigneeImageUrl}
                              />
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <MessageSquare className="size-3" />
                                {task.commentCount}
                              </span>
                            </div>
                            {task.dueDate && (
                              <p
                                className={`mt-3 text-xs ${new Date(task.dueDate) < new Date() && status !== 'Done' ? 'text-destructive' : 'text-muted-foreground'}`}
                              >
                                Due {new Date(task.dueDate).toLocaleDateString()}
                              </p>
                            )}
                            <select
                              aria-label={`Move ${task.title}`}
                              className={`${nativeSelectClass} mt-3 h-8 text-xs`}
                              disabled={!task.canEdit || !!moving}
                              value={task.status}
                              onChange={(e) => move(task, e.target.value)}
                            >
                              {[task.status, ...nextStatuses[task.status]].map((item) => (
                                <option key={item} value={item}>
                                  {workStatuses[item]}
                                </option>
                              ))}
                            </select>
                          </article>
                        ))}
                    </div>
                  </section>
                ))}
              </div>
              {!tasks.length && (
                <p className="mt-5 text-center text-sm text-muted-foreground">
                  No tasks match this board.
                </p>
              )}
              {query.hasNextPage && (
                <Button
                  variant="outline"
                  loading={query.isFetchingNextPage}
                  className="mt-5"
                  onClick={() => query.fetchNextPage()}
                >
                  Load more tasks
                </Button>
              )}
              <p className="mt-4 text-xs text-muted-foreground">
                Showing {tasks.length} of {query.data?.pages[0]?.totalCount || 0} tasks. Column
                counts show loaded cards. On touch devices or with a keyboard, use each card's move
                menu.
              </p>
            </QueryState>
            {creating && (
              <EditAgileDialog
                projectId={projectId}
                kind="tasks"
                context={context.data}
                onClose={() => setCreating(false)}
              />
            )}
            {taskId && (
              <TaskDialog
                projectId={projectId}
                taskId={taskId}
                context={context.data}
                onClose={() => setTaskId(null)}
              />
            )}
          </>
        )}
      </QueryState>
    </PageContainer>
  )
}
