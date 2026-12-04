import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { agileApi } from '@/services/agile-api.js'
import { Modal } from '@/components/common/modal.jsx'
import { QueryState, DeletionDialog, ActivityList } from '@/components/management/common.jsx'
import { dateLabel } from '@/components/management/hooks.js'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Avatar } from '@/components/ui/avatar.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { AgileForm } from './agile-form.jsx'
import { useAgileItem, useRefreshAgile, workStatuses } from './hooks.js'

export function EditAgileDialog({ projectId, kind, item, context, onClose, defaultStoryId }) {
  const refresh = useRefreshAgile(projectId)
  const singular = { epics: 'epic', stories: 'story', tasks: 'task', sprints: 'sprint' }[kind]
  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={`${item?.id ? 'Edit' : 'Create'} ${singular}`}
      description="Changes are saved only when you submit this form."
      className="max-w-2xl"
    >
      <AgileForm
        key={item?.id || 'new'}
        kind={kind}
        item={item}
        context={context}
        defaultStoryId={defaultStoryId}
        onSubmit={async (body) => {
          await agileApi.save(projectId, kind, item?.id, body)
          onClose()
          await refresh()
          toast.success(`${singular[0].toUpperCase() + singular.slice(1)} saved.`)
        }}
      />
    </Modal>
  )
}
export function StoryDialog({ projectId, storyId, context, onClose, onCreateTask }) {
  const query = useAgileItem(projectId, 'stories', storyId)
  const refresh = useRefreshAgile(projectId)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [criterion, setCriterion] = useState('')
  const [editingCriterion, setEditingCriterion] = useState(null)
  const [criterionPending, setCriterionPending] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const story = query.data
  const run = async (operation) => {
    setBusy(true)
    setError('')
    try {
      await operation()
      await refresh()
    } catch (reason) {
      setError(reason.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={story?.title || 'User story'}
      description="Story details, acceptance criteria and refinement."
      className="max-w-3xl"
    >
      <QueryState query={query}>
        {story && (
          <>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{workStatuses[story.status]}</Badge>
              <Badge variant="outline">{story.priority}</Badge>
              <Badge variant="outline">{story.storyPoints ?? 'Unestimated'} points</Badge>
              <Badge variant={story.isRefined ? 'success' : 'warning'}>
                {story.isRefined ? 'Ready' : 'Needs refinement'}
              </Badge>
            </div>
            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
              {story.description || 'No description yet.'}
            </p>
            <div className="grid gap-3 text-xs text-muted-foreground sm:grid-cols-2">
              <p>Epic: {story.epicTitle || 'None'}</p>
              <p>Sprint: {story.sprintName || 'Not planned'}</p>
              <p>Assignee: {story.assigneeName || 'Unassigned'}</p>
              <p>Reporter: {story.reporterName}</p>
              <p>
                Tasks: {story.completedTaskCount}/{story.taskCount} done
              </p>
              <p>Updated: {dateLabel(story.updatedAt)}</p>
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <section className="space-y-3 border-t pt-5">
              <h2 className="font-semibold">Acceptance criteria</h2>
              {story.acceptanceCriteria.length ? (
                <ul className="space-y-3">
                  {story.acceptanceCriteria.map((item) => (
                    <li key={item.id} className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        className="mt-1 accent-primary"
                        aria-label={`Complete ${item.description}`}
                        checked={
                          criterionPending?.id === item.id
                            ? criterionPending.checked
                            : item.isCompleted
                        }
                        disabled={busy || !story.canEdit || story.status === 'Done'}
                        onChange={async (event) => {
                          const checked = event.target.checked
                          setCriterionPending({ id: item.id, checked })
                          await run(() =>
                            agileApi.criterion(projectId, storyId, item.id, {
                              description: item.description,
                              isCompleted: checked,
                              expectedVersion: item.version,
                            }),
                          )
                          setCriterionPending(null)
                        }}
                      />
                      <span className="min-w-0 flex-1 break-words text-sm">{item.description}</span>
                      {story.canEdit && story.status !== 'Done' && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit criterion ${item.description}`}
                            disabled={busy}
                            onClick={() => {
                              setEditingCriterion(item)
                              setCriterion(item.description)
                            }}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={busy}
                            aria-label={`Delete criterion ${item.description}`}
                            onClick={() =>
                              run(() =>
                                agileApi.removeCriterion(projectId, storyId, item.id, item.version),
                              )
                            }
                          >
                            <Trash2 />
                          </Button>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No acceptance criteria yet.</p>
              )}
              {story.canEdit && story.status !== 'Done' && (
                <form
                  className="flex flex-col gap-3 sm:flex-row"
                  onSubmit={async (event) => {
                    event.preventDefault()
                    if (!criterion.trim()) return
                    await run(async () => {
                      await agileApi.criterion(projectId, storyId, editingCriterion?.id, {
                        description: criterion,
                        isCompleted: editingCriterion?.isCompleted || false,
                        expectedVersion: editingCriterion?.version || story.version,
                      })
                      setCriterion('')
                      setEditingCriterion(null)
                    })
                  }}
                >
                  <Input
                    aria-label="Acceptance criterion"
                    placeholder="Describe a testable condition"
                    maxLength={2000}
                    value={criterion}
                    onChange={(e) => setCriterion(e.target.value)}
                  />
                  <Button type="submit" loading={busy} disabled={!criterion.trim()}>
                    {editingCriterion ? 'Save criterion' : 'Add criterion'}
                  </Button>
                  {editingCriterion && (
                    <Button
                      onClick={() => {
                        setEditingCriterion(null)
                        setCriterion('')
                      }}
                      variant="outline"
                    >
                      Cancel
                    </Button>
                  )}
                </form>
              )}
            </section>
            <div className="flex flex-wrap gap-2 border-t pt-5">
              {story.canEdit && (
                <>
                  <Button variant="outline" disabled={busy} onClick={() => setEditing(true)}>
                    <Pencil />
                    Edit story
                  </Button>
                  <Button
                    variant="outline"
                    loading={busy}
                    disabled={story.isRefined}
                    onClick={() => run(() => agileApi.refine(projectId, storyId, story.version))}
                  >
                    Mark ready for planning
                  </Button>
                  {story.status !== 'Done' && (
                    <Button variant="outline" onClick={() => onCreateTask(storyId)}>
                      <Plus />
                      Add task
                    </Button>
                  )}
                </>
              )}
              {story.canDelete && (
                <Button variant="destructive" onClick={() => setDeleting(true)}>
                  Delete story
                </Button>
              )}
            </div>
            {!story.canEdit && (
              <p className="text-xs text-muted-foreground">
                Your role or the completed sprint makes this story read only.
              </p>
            )}
            {editing && (
              <EditAgileDialog
                projectId={projectId}
                kind="stories"
                item={story}
                context={context}
                onClose={() => setEditing(false)}
              />
            )}
            {deleting && (
              <DeletionDialog
                kind="story"
                resource={{ name: story.title }}
                onClose={() => setDeleting(false)}
                onDelete={async (confirmationName) => {
                  await agileApi.remove(projectId, 'stories', storyId, {
                    confirmationName,
                    expectedVersion: story.version,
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
export function TaskDialog({ projectId, taskId, context, onClose }) {
  const query = useAgileItem(projectId, 'tasks', taskId)
  const comments = useQuery({
    queryKey: ['agile', projectId, 'comments', taskId],
    queryFn: () => agileApi.comments(projectId, taskId),
  })
  const history = useQuery({
    queryKey: ['agile', projectId, 'activity', taskId],
    queryFn: () => agileApi.taskActivity(projectId, taskId),
  })
  const refresh = useRefreshAgile(projectId)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [content, setContent] = useState('')
  const [commentEdit, setCommentEdit] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const task = query.data
  const run = async (work) => {
    setBusy(true)
    setError('')
    try {
      await work()
      await refresh()
    } catch (reason) {
      setError(reason.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={task?.title || 'Task details'}
      description="Manage work details, discussion and activity."
      className="max-w-3xl"
    >
      <QueryState query={query}>
        {task && (
          <>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{workStatuses[task.status]}</Badge>
              <Badge variant="outline">{task.priority}</Badge>
              <Badge variant="outline">{task.storyTitle || 'Standalone task'}</Badge>
            </div>
            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
              {task.description || 'No description yet.'}
            </p>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              {[
                ['Assignee', task.assigneeName || 'Unassigned'],
                ['Due date', task.dueDate ? new Date(task.dueDate).toLocaleString() : 'Not set'],
                ['Estimated hours', task.estimatedHours ?? 'Not estimated'],
                ['Actual hours', task.actualHours],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="mt-1 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-2">
              {task.canEdit && (
                <Button variant="outline" onClick={() => setEditing(true)}>
                  <Pencil />
                  Edit task
                </Button>
              )}
              {task.canDelete && (
                <Button variant="destructive" onClick={() => setDeleting(true)}>
                  <Trash2 />
                  Delete task
                </Button>
              )}
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <section className="space-y-4 border-t pt-5">
              <h2 className="font-semibold">Comments</h2>
              <QueryState query={comments}>
                {comments.data?.length ? (
                  <ul className="space-y-4">
                    {comments.data.map((comment) => (
                      <li key={comment.id} className="flex gap-3">
                        <Avatar name={comment.authorName} src={comment.authorImageUrl} />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium">
                            {comment.authorName}{' '}
                            <span className="font-normal text-muted-foreground">
                              · {new Date(comment.createdAt).toLocaleString()}
                            </span>
                          </p>
                          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">
                            {comment.content}
                          </p>
                          {comment.canEdit && (
                            <div className="mt-1 flex gap-3">
                              <Button
                                variant="link"
                                size="sm"
                                onClick={() => {
                                  setCommentEdit(comment)
                                  setContent(comment.content)
                                }}
                              >
                                Edit comment
                              </Button>
                              <Button
                                variant="link"
                                size="sm"
                                disabled={busy}
                                onClick={() =>
                                  run(() =>
                                    agileApi.removeComment(
                                      projectId,
                                      taskId,
                                      comment.id,
                                      comment.version,
                                    ),
                                  )
                                }
                              >
                                Delete comment
                              </Button>
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No comments yet.</p>
                )}
              </QueryState>
              {context.canContribute && (
                <form
                  className="space-y-3"
                  onSubmit={async (event) => {
                    event.preventDefault()
                    if (!content.trim()) return
                    await run(async () => {
                      await agileApi.comment(projectId, taskId, commentEdit?.id, {
                        content,
                        expectedVersion: commentEdit?.version || 0,
                      })
                      setContent('')
                      setCommentEdit(null)
                    })
                  }}
                >
                  <FormField id="task-comment" label="Comment">
                    <Textarea
                      value={content}
                      maxLength={4000}
                      onChange={(e) => setContent(e.target.value)}
                    />
                  </FormField>
                  <Button type="submit" loading={busy} disabled={!content.trim()}>
                    {commentEdit ? 'Save comment' : 'Post comment'}
                  </Button>
                  {commentEdit && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setCommentEdit(null)
                        setContent('')
                      }}
                    >
                      Cancel edit
                    </Button>
                  )}
                </form>
              )}
            </section>
            <section className="border-t pt-5">
              <h2 className="font-semibold">Activity history</h2>
              <QueryState query={history}>
                <ActivityList items={history.data} />
              </QueryState>
            </section>
            {editing && (
              <EditAgileDialog
                projectId={projectId}
                kind="tasks"
                item={task}
                context={context}
                onClose={() => setEditing(false)}
              />
            )}
            {deleting && (
              <DeletionDialog
                kind="task"
                resource={{ name: task.title }}
                onClose={() => setDeleting(false)}
                onDelete={async (confirmationName) => {
                  await agileApi.remove(projectId, 'tasks', taskId, {
                    confirmationName,
                    expectedVersion: task.version,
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
