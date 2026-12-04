import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Sparkles, Check, Pencil, RefreshCw, ShieldCheck } from 'lucide-react'
import { agentsApi, type AgentKind, type Execution } from '@/services/agents-api.ts'
import { agileApi } from '@/services/agile-api.js'
import { useAgileContext } from '@/components/agile/hooks.js'
import { RecommendationEditor } from '@/components/agents/recommendation-editor.tsx'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'

const agents: { id: AgentKind; name: string; description: string }[] = [
  {
    id: 'Requirements',
    name: 'Requirements agent',
    description: 'Find gaps and conflicts, then propose epics and testable stories.',
  },
  {
    id: 'SprintPlanning',
    name: 'Sprint planning agent',
    description: 'Choose feasible work using recorded capacity, estimates and dependencies.',
  },
  {
    id: 'RiskAnalysis',
    name: 'Risk analysis agent',
    description: 'Explain risks supported by actual project work and delivery metrics.',
  },
  {
    id: 'Retrospective',
    name: 'Retrospective agent',
    description: 'Turn completed sprint evidence and shared feedback into improvements.',
  },
]
const feedbackSchema = z.object({
  content: z.string().trim().min(2, 'Enter feedback.').max(2000),
  category: z.enum(['WentWell', 'Improve', 'Blocker']),
  topic: z.enum(['Delivery', 'Quality', 'Collaboration', 'Process']),
  isPrivate: z.boolean(),
})
type FeedbackForm = z.infer<typeof feedbackSchema>
interface AgileContext {
  projectName: string
  canMaintain: boolean
  canContribute: boolean
  sprints: { id: string; name: string; status: string }[]
}
const readable = (key: string) =>
  key.replace(/([A-Z])/g, ' $1').replace(/^./, (char) => char.toUpperCase())

function ProjectAgents({ projectId }: { projectId: string }) {
  const cache = useQueryClient()
  const permissions: UseQueryResult<AgileContext> = useAgileContext(projectId)
  const [agent, setAgent] = useState<AgentKind>('Requirements')
  const [sprintId, setSprintId] = useState('')
  const [product, setProduct] = useState('')
  const [execution, setExecution] = useState<Execution | null>(null)
  const [output, setOutput] = useState<Record<string, unknown> | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [decision, setDecision] = useState<'approve' | 'reject' | 'apply' | null>(null)
  const [taskId, setTaskId] = useState('')
  const [reason, setReason] = useState('')
  const [storyId, setStoryId] = useState('')
  const [dependencies, setDependencies] = useState<string[]>([])
  const feedbackForm = useForm<FeedbackForm>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { content: '', category: 'Improve', topic: 'Process', isPrivate: false },
  })
  const context = useQuery({
    queryKey: ['agents', projectId, 'context', sprintId],
    queryFn: () => agentsApi.context(projectId, sprintId),
    enabled: !!permissions.data,
  })
  const history = useQuery({
    queryKey: ['agents', projectId, 'history'],
    queryFn: () => agentsApi.history(projectId),
    enabled: !!permissions.data,
    refetchInterval: (query) =>
      query.state.data?.some((item) => item.status === 'Running') ? 5000 : false,
  })
  const feedback = useQuery({
    queryKey: ['agents', projectId, 'feedback', sprintId],
    queryFn: () => agentsApi.feedback(projectId, sprintId),
    enabled: !!sprintId && !!permissions.data,
  })
  const refresh = async () => {
    await cache.invalidateQueries({ queryKey: ['agents', projectId] })
    await cache.invalidateQueries({ queryKey: ['agile', projectId] })
  }
  const run = async (operation: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await operation()
      await refresh()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The operation could not be completed.')
    } finally {
      setBusy(false)
    }
  }
  const load = (item: Execution) => {
    setExecution(item)
    setOutput(item.output ? structuredClone(item.output) : null)
    setEditing(false)
    setSelected(
      ((item.output?.stories || item.output?.actions || []) as { key: string }[]).map(
        (entry) => entry.key,
      ),
    )
  }
  const performDecision = () =>
    run(async () => {
      if (!execution || !output) return
      const result =
        decision === 'apply'
          ? await agentsApi.apply(projectId, execution, selected)
          : await agentsApi.decide(projectId, execution, decision === 'approve', output)
      load(result)
      setDecision(null)
    })
  const generate = () =>
    run(async () => {
      if (agent === 'Requirements' && (product.trim().length < 20 || product.length > 16000))
        throw new Error('Describe the product in 20–16000 characters.')
      if ((agent === 'SprintPlanning' || agent === 'Retrospective') && !sprintId)
        throw new Error('Choose a sprint for this agent.')
      load(await agentsApi.run(projectId, agent, sprintId, product.trim()))
    })
  if (permissions.isPending)
    return (
      <PageContainer>
        <p role="status">Loading project agents…</p>
      </PageContainer>
    )
  if (permissions.isError)
    return (
      <PageContainer>
        <p role="alert">{permissions.error.message}</p>
        <Button onClick={() => permissions.refetch()}>Retry</Button>
      </PageContainer>
    )
  const canGenerate =
    permissions.data.canContribute &&
    (!['Requirements', 'SprintPlanning'].includes(agent) || permissions.data.canMaintain)
  const evidenceContext = execution?.context ?? context.data
  const itemList = (output?.stories || output?.actions || []) as { key: string; title: string }[]
  return (
    <PageContainer>
      <PageHeader
        eyebrow={permissions.data.projectName}
        title="Project agents"
        description="Specialized recommendations grounded in your project. You decide what changes."
      />
      <div className="mb-6 flex items-start gap-3 rounded-xl border bg-primary/5 p-4 text-sm leading-6">
        <ShieldCheck className="mt-1 size-5 shrink-0 text-primary" />
        <p>
          Every result is a draft. Approval saves your reviewed recommendation; applying it requires
          a separate confirmation. Agents cannot change project work on their own.
        </p>
      </div>
      {error && (
        <p role="alert" className="mb-5 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </p>
      )}
      <div
        className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        role="group"
        aria-label="Specialized agents"
      >
        {agents.map((item) => (
          <button
            key={item.id}
            disabled={busy}
            aria-pressed={agent === item.id}
            onClick={() => {
              setAgent(item.id)
              setSprintId('')
              setExecution(null)
              setOutput(null)
            }}
            className={`rounded-xl border p-4 text-left transition-colors ${agent === item.id ? 'border-primary bg-primary/5' : 'bg-card hover:bg-muted/50'}`}
          >
            <span className="mb-2 block text-sm font-semibold">{item.name}</span>
            <span className="text-xs leading-5 text-muted-foreground">{item.description}</span>
          </button>
        ))}
      </div>
      <div className="grid min-w-0 gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Card className="space-y-4 p-5">
            <h2 className="font-semibold">Run an agent</h2>
            {agent === 'Requirements' && (
              <FormField id="agent-product" label="Product description">
                <Textarea
                  rows={6}
                  maxLength={16000}
                  value={product}
                  onChange={(event) => setProduct(event.target.value)}
                  placeholder="Describe your users, product goals and expected behavior."
                />
              </FormField>
            )}
            {agent !== 'Requirements' && (
              <FormField id="agent-sprint" label="Sprint">
                <select
                  className="w-full rounded-lg border bg-background p-2 text-sm"
                  value={sprintId}
                  disabled={busy}
                  onChange={(event) => setSprintId(event.target.value)}
                >
                  <option value="">
                    {agent === 'RiskAnalysis' ? 'Whole project' : 'Select a sprint'}
                  </option>
                  {permissions.data.sprints
                    .filter((item) =>
                      agent === 'SprintPlanning'
                        ? item.status === 'Draft'
                        : agent === 'Retrospective'
                          ? item.status === 'Completed'
                          : true,
                    )
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} · {item.status}
                      </option>
                    ))}
                </select>
              </FormField>
            )}
            <Button
              loading={busy}
              disabled={!canGenerate || context.isPending || context.isError}
              onClick={generate}
            >
              <Sparkles /> Generate recommendation
            </Button>
            {!canGenerate && (
              <p className="text-xs leading-5 text-muted-foreground">
                Requirements and sprint plans require project maintainer access. Other agents
                require project write access.
              </p>
            )}
          </Card>
          <Card className="space-y-3 p-5" role="region" aria-label="Agent execution history">
            <h2 className="font-semibold">Execution history</h2>
            {history.isPending && <p role="status">Loading executions…</p>}
            {history.isError && <p role="alert">{history.error.message}</p>}
            {history.data?.length === 0 && (
              <p className="text-sm text-muted-foreground">No executions yet.</p>
            )}
            {history.data?.map((item) => (
              <button
                key={item.id}
                className="flex w-full items-center justify-between gap-2 rounded-lg border p-3 text-left text-xs"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    load(await agentsApi.execution(projectId, item.id))
                  })
                }
              >
                <span>
                  {agents.find((definition) => definition.id === item.agent)?.name}
                  <span className="mt-1 block text-muted-foreground">
                    {new Date(item.startedAt).toLocaleString()}
                  </span>
                </span>
                <Badge variant="outline">{item.status}</Badge>
              </button>
            ))}
          </Card>
        </div>
        <div className="min-w-0 space-y-6">
          <Card className="space-y-4 p-5" role="region" aria-label="Verified project evidence">
            <h2 className="font-semibold">
              {execution ? 'Evidence used by this recommendation' : 'Verified project evidence'}
            </h2>
            {context.isPending && <p role="status">Loading project evidence…</p>}
            {context.isError && (
              <div>
                <p role="alert">{context.error.message}</p>
                <Button onClick={() => context.refetch()}>Retry</Button>
              </div>
            )}
            {evidenceContext && (
              <>
                <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {Object.entries(evidenceContext.metrics).map(([key, value]) => (
                    <div key={key} className="rounded-lg bg-muted/40 p-3">
                      <dt className="text-xs text-muted-foreground">{readable(key)}</dt>
                      <dd className="mt-1 text-lg font-semibold">
                        {value === null
                          ? 'Unknown'
                          : `${value}${key.endsWith('Percent') ? '%' : ''}`}
                      </dd>
                    </div>
                  ))}
                </dl>
                {evidenceContext.limitations.map((limitation) => (
                  <p key={limitation} className="text-xs leading-5 text-muted-foreground">
                    {limitation}
                  </p>
                ))}
              </>
            )}
          </Card>
          <Card className="space-y-5 p-5 sm:p-6" aria-label="Agent recommendation">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold">
                {execution
                  ? agents.find((item) => item.id === execution.agent)?.name
                  : 'Your recommendation'}
              </h2>
              {execution && (
                <Badge variant={execution.status === 'Applied' ? 'success' : 'outline'}>
                  {execution.status}
                </Badge>
              )}
            </div>
            {busy && (
              <p role="status" className="flex items-center gap-2 text-sm">
                <RefreshCw className="size-4 animate-spin" /> Working on your request…
              </p>
            )}
            {!output && (
              <p className="text-sm leading-6 text-muted-foreground">
                Choose an agent to review a structured recommendation here. Existing work stays
                unchanged until you approve and apply it.
              </p>
            )}
            {execution?.errorCode && (
              <p role="alert">
                Execution failed: {execution.errorCode}. Review the input and start a new execution.
              </p>
            )}
            {output && evidenceContext && (
              <RecommendationEditor
                value={output}
                onChange={setOutput}
                editing={editing && execution?.status === 'Pending'}
                context={evidenceContext}
              />
            )}
            {execution?.status === 'Pending' && output && (
              <div className="flex flex-wrap gap-2 border-t pt-4">
                <Button variant="outline" disabled={busy} onClick={() => setEditing(!editing)}>
                  <Pencil />
                  {editing ? 'Finish editing' : 'Edit recommendation'}
                </Button>
                <Button
                  disabled={busy || !permissions.data.canContribute}
                  onClick={() => setDecision('approve')}
                >
                  <Check />
                  Review and approve
                </Button>
                <Button
                  variant="ghost"
                  disabled={busy || !permissions.data.canContribute}
                  onClick={() => setDecision('reject')}
                >
                  Reject
                </Button>
              </div>
            )}
            {execution?.status === 'Approved' && output && (
              <div className="space-y-4 border-t pt-4">
                <p className="text-sm leading-6">
                  {execution.agent === 'SprintPlanning'
                    ? 'Applying replaces the selected draft sprint scope with the approved story selection. Active sprints are never changed by this agent.'
                    : execution.agent === 'Requirements'
                      ? 'Select stories to create with their epics, requirements and acceptance criteria. Include prerequisite stories.'
                      : 'Select approved action items to create as unassigned project tasks.'}
                </p>
                {itemList.map((item) => (
                  <label key={item.key} className="flex items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={selected.includes(item.key)}
                      onChange={(event) =>
                        setSelected(
                          event.target.checked
                            ? [...selected, item.key]
                            : selected.filter((key) => key !== item.key),
                        )
                      }
                    />
                    {item.title}
                  </label>
                ))}
                <Button
                  disabled={
                    busy ||
                    !permissions.data.canMaintain ||
                    (itemList.length > 0 && selected.length === 0)
                  }
                  onClick={() => setDecision('apply')}
                >
                  Apply approved changes
                </Button>
                {!permissions.data.canMaintain && (
                  <p className="text-xs text-muted-foreground">
                    Applying project changes requires a maintainer.
                  </p>
                )}
              </div>
            )}
            {execution?.status === 'Applied' && (
              <p className="text-sm text-success">
                Applied after confirmation. {execution.appliedIds.length} project records were
                affected.
              </p>
            )}
            {execution && (
              <details className="border-t pt-4">
                <summary className="cursor-pointer text-xs font-semibold text-muted-foreground">
                  Execution details
                </summary>
                <p className="my-3 text-xs">
                  {execution.provider} · {execution.model} · Input tokens:{' '}
                  {execution.inputTokens ?? 'Unavailable'} · Output tokens:{' '}
                  {execution.outputTokens ?? 'Unavailable'}
                </p>
                <ol className="space-y-2 text-xs">
                  {execution.trace.map((step) => (
                    <li key={step.step}>
                      {readable(step.step)} · {step.status} · {step.durationMs} ms
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </Card>
          {sprintId &&
            permissions.data.sprints.some(
              (item) => item.id === sprintId && item.status !== 'Draft',
            ) && (
              <Card className="space-y-4 p-5">
                <h2 className="font-semibold">Sprint feedback</h2>
                <p className="text-xs leading-5 text-muted-foreground">
                  Shared feedback can inform retrospective drafts. Private notes are visible only to
                  you and are never sent to an AI agent.
                </p>
                <form
                  className="space-y-3"
                  onSubmit={feedbackForm.handleSubmit((values) =>
                    run(async () => {
                      await agentsApi.addFeedback(projectId, sprintId, values)
                      feedbackForm.reset()
                    }),
                  )}
                >
                  <FormField
                    id="agent-feedback"
                    label="Your feedback"
                    error={feedbackForm.formState.errors.content?.message}
                  >
                    <Textarea maxLength={2000} {...feedbackForm.register('content')} />
                  </FormField>
                  <div className="flex flex-wrap gap-3">
                    <select
                      aria-label="Feedback category"
                      className="rounded-lg border bg-background p-2 text-sm"
                      {...feedbackForm.register('category')}
                    >
                      <option value="WentWell">Went well</option>
                      <option value="Improve">Could improve</option>
                      <option value="Blocker">Blocker</option>
                    </select>
                    <select
                      aria-label="Feedback topic"
                      className="rounded-lg border bg-background p-2 text-sm"
                      {...feedbackForm.register('topic')}
                    >
                      {['Delivery', 'Quality', 'Collaboration', 'Process'].map((topic) => (
                        <option key={topic}>{topic}</option>
                      ))}
                    </select>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" {...feedbackForm.register('isPrivate')} />
                      Private note
                    </label>
                  </div>
                  <Button type="submit" disabled={busy || !permissions.data.canContribute}>
                    Submit feedback
                  </Button>
                </form>
                {feedback.isError && <p role="alert">{feedback.error.message}</p>}
                {feedback.data?.length === 0 && (
                  <p className="text-sm text-muted-foreground">No feedback yet.</p>
                )}
                {feedback.data?.map((item) => (
                  <div key={item.id} className="space-y-2 rounded-lg border p-3">
                    <Badge variant="outline">
                      {item.isPrivate ? 'Private' : 'Shared'} · {item.topic}
                    </Badge>
                    <p className="whitespace-pre-wrap break-words text-sm">{item.content}</p>
                    {item.canDelete && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          run(async () => {
                            await agentsApi.deleteFeedback(projectId, item.id)
                          })
                        }
                      >
                        Delete feedback
                      </Button>
                    )}
                  </div>
                ))}
              </Card>
            )}
          {context.data && permissions.data.canContribute && (
            <Card className="space-y-4 p-5">
              <h2 className="font-semibold">Keep planning inputs accurate</h2>
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-3">
                  <FormField id="agent-block-task" label="Blocked task">
                    <select
                      className="w-full rounded-lg border bg-background p-2 text-sm"
                      value={taskId}
                      onChange={(event) => {
                        setTaskId(event.target.value)
                        setReason(
                          context.data?.tasks.find((item) => item.id === event.target.value)
                            ?.blockerReason || '',
                        )
                      }}
                    >
                      <option value="">Select an unfinished task</option>
                      {context.data.tasks
                        .filter((item) => item.status !== 'Done')
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title}
                            {item.isBlocked ? ' · Blocked' : ''}
                          </option>
                        ))}
                    </select>
                  </FormField>
                  <Textarea
                    aria-label="Blocker reason"
                    value={reason}
                    maxLength={2000}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="Describe what prevents progress."
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      disabled={busy || !taskId || reason.trim().length < 2}
                      onClick={() =>
                        run(async () => {
                          const task = await agileApi.item(projectId, 'tasks', taskId)
                          await agentsApi.blocker(projectId, taskId, task.version, true, reason)
                        })
                      }
                    >
                      Mark blocked
                    </Button>
                    <Button
                      variant="ghost"
                      disabled={busy || !taskId}
                      onClick={() =>
                        run(async () => {
                          const task = await agileApi.item(projectId, 'tasks', taskId)
                          await agentsApi.blocker(projectId, taskId, task.version, false, '')
                        })
                      }
                    >
                      Clear blocker
                    </Button>
                  </div>
                </div>
                <div className="space-y-3">
                  <FormField id="agent-dependency-story" label="Story dependencies">
                    <select
                      className="w-full rounded-lg border bg-background p-2 text-sm"
                      value={storyId}
                      onChange={(event) => {
                        setStoryId(event.target.value)
                        setDependencies(
                          context.data?.stories.find((item) => item.id === event.target.value)
                            ?.dependencies || [],
                        )
                      }}
                    >
                      <option value="">Select an unfinished story</option>
                      {context.data.stories
                        .filter((item) => item.status !== 'Done')
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title}
                          </option>
                        ))}
                    </select>
                  </FormField>
                  <select
                    aria-label="Prerequisite stories"
                    multiple
                    className="min-h-28 w-full rounded-lg border bg-background p-2 text-sm"
                    value={dependencies}
                    onChange={(event) =>
                      setDependencies(
                        Array.from(event.target.selectedOptions).map((option) => option.value),
                      )
                    }
                  >
                    {context.data.stories
                      .filter((item) => item.id !== storyId)
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title}
                        </option>
                      ))}
                  </select>
                  <Button
                    variant="outline"
                    disabled={busy || !storyId}
                    onClick={() =>
                      run(async () => {
                        const story = await agileApi.item(projectId, 'stories', storyId)
                        await agentsApi.dependencies(
                          projectId,
                          storyId,
                          story.version,
                          dependencies,
                        )
                      })
                    }
                  >
                    Save dependencies
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
      {decision && execution && (
        <Modal
          open
          title={
            decision === 'approve'
              ? 'Approve recommendation'
              : decision === 'apply'
                ? 'Apply approved changes'
                : 'Reject recommendation'
          }
          description={
            decision === 'approve'
              ? 'Save this reviewed draft. Project work will be updated only after separate application.'
              : decision === 'apply'
                ? 'Confirm the selected project changes. This applies only the approved recommendation.'
                : 'Reject this draft without changing project work.'
          }
          onOpenChange={(open) => {
            if (!open && !busy) setDecision(null)
          }}
        >
          <Button
            loading={busy}
            variant={decision === 'reject' ? 'destructive' : 'default'}
            onClick={performDecision}
          >
            Confirm {decision}
          </Button>
        </Modal>
      )}
    </PageContainer>
  )
}
export default function AgentsPage() {
  const { projectId } = useParams()
  return projectId ? (
    <ProjectAgents key={projectId} projectId={projectId} />
  ) : (
    <PageContainer>
      <p role="alert">Choose a project.</p>
    </PageContainer>
  )
}
