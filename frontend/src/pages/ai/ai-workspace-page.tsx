import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery, useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { Sparkles, RefreshCw, Check, X, Pencil, LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import { aiApi } from '@/services/ai-api.ts'
import {
  suggestionItems,
  type AiOperation,
  type AiGeneration,
  type AiResult,
  type RequirementsDraft,
  type SuggestionsDraft,
} from '@/types/ai.ts'
import { managementApi } from '@/services/management-api.js'
import { useWorkspace } from '@/contexts/workspace-context.js'
import { useAgileContext, useAgileItem, useRefreshAgile } from '@/components/agile/hooks.js'
import { nativeSelectClass } from '@/components/management/hooks.js'
import { QueryState } from '@/components/management/common.jsx'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { RequirementsEditor, SuggestionsEditor } from '@/components/ai/draft-editor.tsx'
import { validateDraft } from '@/components/ai/validation.ts'

const modes = {
  Requirements: [
    'Requirements analyzer',
    'Describe your product and turn the idea into a structured draft.',
    'requirements',
  ],
  Stories: [
    'User story generator',
    'Build reviewable user stories from approved or written project requirements.',
    'story-generator',
  ],
  Tasks: [
    'Task breakdown',
    'Break a real project story into development task suggestions.',
    'task-breakdown',
  ],
}

interface AiProjectContext {
  projectName: string
  canContribute: boolean
  canMaintain: boolean
  members: { id: string; fullName: string }[]
  epics: { id: string; title: string; status: string }[]
  storyOptions: { id: string; title: string }[]
}

function AiProjectWorkspace({
  projectId,
  operation,
  initialRequirementsId,
}: {
  projectId: string
  operation: AiOperation
  initialRequirementsId: string | null
}) {
  const context: UseQueryResult<AiProjectContext> = useAgileContext(projectId)
  const cache = useQueryClient()
  const refreshAgile = useRefreshAgile(projectId)
  const capabilities = useQuery({
    queryKey: ['ai', projectId, 'capabilities'],
    queryFn: () => aiApi.capabilities(projectId),
    enabled: !!context.data,
    retry: false,
  })
  const requirements = useQuery({
    queryKey: ['ai', projectId, 'requirements'],
    queryFn: () => aiApi.requirements(projectId),
    enabled: !!context.data,
  })
  const history = useQuery({
    queryKey: ['ai', projectId, 'history'],
    queryFn: () => aiApi.history(projectId),
    enabled: !!context.data,
    refetchInterval: (query) =>
      query.state.data?.some((item) => item.status === 'Running') ? 5000 : false,
  })
  const [input, setInput] = useState('')
  const [count, setCount] = useState<number | ''>(4)
  const [requirementsId, setRequirementsId] = useState(initialRequirementsId || '')
  const [storyId, setStoryId] = useState('')
  const [draft, setDraft] = useState<AiGeneration | null>(null)
  const [result, setResult] = useState<AiResult | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [editing, setEditing] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [action, setAction] = useState<'approve' | 'reject' | 'regenerate' | null>(null)
  const [assigneeId, setAssigneeId] = useState('')
  const [epicId, setEpicId] = useState('')
  const source = useAgileItem(projectId, 'stories', draft?.sourceUserStoryId)
  const changedSource =
    draft?.operation === 'Tasks' && source.data && source.data.version !== draft.sourceVersion
  const refresh = async () => {
    await Promise.all([cache.invalidateQueries({ queryKey: ['ai', projectId] }), refreshAgile()])
  }
  const load = (item: AiGeneration) => {
    setDraft(item)
    setResult(item.result)
    setSelected([])
    if (item.sourceUserStoryId) setStoryId(item.sourceUserStoryId)
    setEditing(false)
    setError('')
  }
  const generate = async () => {
    setAction(null)
    setError('')
    if (operation === 'Tasks' && !storyId) {
      setError('Choose a user story.')
      return
    }
    if (operation !== 'Tasks' && !requirementsId && input.trim().length < 20) {
      setError('Describe the product or requirements in at least 20 characters.')
      return
    }
    if (count === '' || !Number.isInteger(count) || count < 1 || count > 12) {
      setError('Request between 1 and 12 suggestions.')
      return
    }
    setGenerating(true)
    const clientRequestId = crypto.randomUUID()
    try {
      const item = await aiApi.generate(projectId, {
        operation,
        input: input.trim(),
        count,
        clientRequestId,
        requirementsId: operation === 'Stories' && requirementsId ? requirementsId : null,
        userStoryId: operation === 'Tasks' ? storyId : null,
      })
      load(item)
      await refresh()
      toast.success('AI draft ready for review.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'AI generation failed. Try again.')
      try {
        const item = await aiApi.byRequest(projectId, clientRequestId)
        if (item.status === 'Pending') load(item)
      } catch {
        /* The request may not have reached the API. */
      }
      await history.refetch()
    } finally {
      setGenerating(false)
    }
  }
  const approve = async () => {
    if (!draft || !result) return
    setBusy(true)
    setError('')
    try {
      const saved = await aiApi.approve(projectId, draft.id, {
        expectedVersion: draft.version,
        result,
        selectedKeys: selected,
        assigneeId: assigneeId || null,
        epicId: operation === 'Stories' ? epicId || null : null,
        confirmSave: true,
      })
      setDraft(saved)
      setResult(null)
      setAction(null)
      await refresh()
      toast.success('Approved content saved to the project.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Approval failed. Try again.')
    } finally {
      setBusy(false)
    }
  }
  const review = () => {
    const invalid = validateDraft(operation, result, selected)
    if (invalid) {
      setError(invalid)
      return
    }
    setError('')
    setAssigneeId('')
    setEpicId('')
    setAction('approve')
  }
  const canGenerate =
    !!context.data?.canContribute && (operation !== 'Requirements' || !!context.data?.canMaintain)
  const canApprove = canGenerate && (operation !== 'Requirements' || !!context.data?.canMaintain)
  return (
    <QueryState query={context}>
      {context.data && (
        <>
          <Card className="mb-6 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Project</p>
                <h2 className="mt-1 font-semibold">{context.data.projectName}</h2>
              </div>
              <Button asChild variant="outline">
                <Link to={`/app/projects/${projectId}`}>Open project</Link>
              </Button>
            </div>
            {capabilities.data && (
              <p className="mt-4 text-xs text-muted-foreground">
                {capabilities.data.provider} · {capabilities.data.model}
              </p>
            )}
            {capabilities.isError && (
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-warning">
                <p>{capabilities.error.message}</p>
                <Button variant="outline" size="sm" onClick={() => capabilities.refetch()}>
                  Check AI service
                </Button>
              </div>
            )}
            {capabilities.data && !capabilities.data.configured && (
              <p className="mt-4 text-sm text-warning">
                The LLM provider needs an API key before generation is available.
              </p>
            )}
          </Card>
          {!canGenerate && (
            <p className="mb-6 rounded-lg border p-4 text-sm text-muted-foreground">
              Your project role is read only. Approved requirements are available below.
            </p>
          )}
          {canGenerate && (
            <Card className="mb-8 p-5 sm:p-6">
              <form
                className="space-y-5"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (draft?.status === 'Pending') setAction('regenerate')
                  else generate()
                }}
              >
                {operation === 'Tasks' ? (
                  <FormField id="ai-source-story" label="User story" required>
                    <select
                      className={nativeSelectClass}
                      value={storyId}
                      onChange={(event) => setStoryId(event.target.value)}
                    >
                      <option value="">Choose a story</option>
                      {context.data.storyOptions.map((story) => (
                        <option key={story.id} value={story.id}>
                          {story.title}
                        </option>
                      ))}
                    </select>
                  </FormField>
                ) : (
                  <>
                    {operation === 'Stories' && (
                      <FormField id="ai-requirements-source" label="Requirements source">
                        <select
                          className={nativeSelectClass}
                          value={requirementsId}
                          onChange={(event) => setRequirementsId(event.target.value)}
                        >
                          <option value="">Write or paste requirements</option>
                          {requirements.data?.map((document, index) => (
                            <option key={document.id} value={document.id}>
                              Approved version {requirements.data.length - index} ·{' '}
                              {new Date(document.createdAt).toLocaleDateString()}
                            </option>
                          ))}
                        </select>
                      </FormField>
                    )}
                    {(operation === 'Requirements' || !requirementsId) && (
                      <FormField
                        id="ai-idea"
                        label={
                          operation === 'Requirements' ? 'Product idea' : 'Project requirements'
                        }
                        required
                        hint="Describe the users, problem and desired behavior."
                      >
                        <Textarea
                          rows={6}
                          maxLength={16000}
                          placeholder="I want to build an online learning platform where students..."
                          value={input}
                          onChange={(event) => setInput(event.target.value)}
                        />
                      </FormField>
                    )}
                  </>
                )}
                {operation !== 'Requirements' && (
                  <FormField id="ai-count" label="Maximum suggestions">
                    <Input
                      className="max-w-36"
                      type="number"
                      min="1"
                      max="12"
                      step="1"
                      value={count}
                      onChange={(event) =>
                        setCount(event.target.value === '' ? '' : Number(event.target.value))
                      }
                    />
                  </FormField>
                )}
                <Button
                  type="submit"
                  loading={generating}
                  disabled={busy || capabilities.isPending || !capabilities.data?.configured}
                >
                  <Sparkles />
                  {draft?.status === 'Pending' ? 'Regenerate draft' : 'Generate draft'}
                </Button>
                {generating && (
                  <p
                    role="status"
                    className="flex items-center gap-2 text-sm text-muted-foreground"
                  >
                    <LoaderCircle className="size-4 animate-spin" />
                    Generating a structured draft. You can review it before saving anything.
                  </p>
                )}
              </form>
            </Card>
          )}
          {error && (
            <p
              role="alert"
              className="mb-5 whitespace-pre-wrap rounded-lg bg-destructive/10 p-4 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          {draft?.status === 'Approved' && (
            <Card className="mb-8 border-success/30 p-6">
              <Badge variant="success">Approved</Badge>
              <p className="mt-3 text-sm">
                Approved content was saved to {context.data.projectName}.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {operation === 'Requirements' ? (
                  <Button asChild variant="outline">
                    <Link
                      to={`/app/ai/story-generator?projectId=${projectId}&requirementsId=${draft.createdIds[0]}`}
                    >
                      Generate stories from these requirements
                    </Link>
                  </Button>
                ) : (
                  <Button asChild variant="outline">
                    <Link
                      to={`/app/projects/${projectId}/${operation === 'Stories' ? 'backlog' : 'board'}`}
                    >
                      View saved {operation.toLowerCase()}
                    </Link>
                  </Button>
                )}
                {operation === 'Stories' && (
                  <Button asChild>
                    <Link to={`/app/ai/task-breakdown?projectId=${projectId}`}>
                      Break down a story
                    </Link>
                  </Button>
                )}
              </div>
            </Card>
          )}
          {draft?.status === 'Pending' && result && (
            <section className="space-y-5" aria-label="AI draft review">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Badge variant="warning">Draft · review required</Badge>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {draft.provider} · {draft.model} · {draft.inputTokens ?? 'Unavailable'} input /{' '}
                    {draft.outputTokens ?? 'Unavailable'} output tokens
                  </p>
                </div>
                <Button
                  variant="outline"
                  disabled={busy || generating}
                  onClick={() => setEditing((value) => !value)}
                >
                  <Pencil />
                  {editing ? 'Preview draft' : 'Edit draft'}
                </Button>
              </div>
              {changedSource && (
                <p role="alert" className="rounded-lg bg-warning/10 p-4 text-sm text-warning">
                  The source story changed. Review it and regenerate the breakdown before saving
                  tasks.
                </p>
              )}
              {operation === 'Tasks' && source.data && (
                <p className="text-sm text-muted-foreground">Source story: {source.data.title}</p>
              )}
              {operation === 'Requirements' ? (
                <RequirementsEditor
                  result={result as RequirementsDraft}
                  editing={editing && canApprove}
                  onChange={setResult}
                />
              ) : (
                <SuggestionsEditor
                  operation={operation}
                  result={result as SuggestionsDraft}
                  editing={editing && canApprove}
                  onChange={setResult}
                  selected={selected}
                  setSelected={setSelected}
                  canSelect={canApprove && !busy}
                />
              )}
              <div className="flex flex-wrap gap-3 rounded-xl border bg-card p-5">
                {canApprove && (
                  <>
                    <Button
                      disabled={
                        busy ||
                        generating ||
                        changedSource ||
                        (operation !== 'Requirements' && !selected.length)
                      }
                      onClick={review}
                    >
                      <Check />
                      Review and approve
                    </Button>
                    {operation !== 'Requirements' && (
                      <Button
                        variant="outline"
                        disabled={busy || generating}
                        onClick={() => setSelected(suggestionItems(result).map((item) => item.key))}
                      >
                        Select all suggestions
                      </Button>
                    )}
                  </>
                )}
                <Button
                  variant="outline"
                  disabled={busy || generating}
                  onClick={() => setAction('reject')}
                >
                  <X />
                  Reject draft
                </Button>
                <Button
                  variant="ghost"
                  disabled={busy || generating}
                  onClick={() => setAction('regenerate')}
                >
                  <RefreshCw />
                  Regenerate
                </Button>
              </div>
              {!canApprove && (
                <p className="text-sm text-muted-foreground">
                  A project maintainer must approve project requirements.
                </p>
              )}
            </section>
          )}
          <section className="mt-10 space-y-4">
            <h2 className="text-lg font-semibold">Recent AI requests</h2>
            <QueryState query={history}>
              {history.data?.filter((item) => item.operation === operation).length ? (
                <div className="space-y-3">
                  {history.data
                    .filter((item) => item.operation === operation)
                    .map((item) => (
                      <Card
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-4 p-4"
                      >
                        <div>
                          <Badge variant={item.status === 'Approved' ? 'success' : 'outline'}>
                            {item.status}
                          </Badge>
                          <p className="mt-2 text-xs text-muted-foreground">
                            {new Date(item.createdAt).toLocaleString()} · {item.provider} ·{' '}
                            {item.model}
                          </p>
                        </div>
                        {item.status === 'Pending' && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy || generating}
                            onClick={async () => {
                              setBusy(true)
                              try {
                                load(await aiApi.item(projectId, item.id))
                              } catch (reason) {
                                setError(
                                  reason instanceof Error
                                    ? reason.message
                                    : 'Could not load draft.',
                                )
                              } finally {
                                setBusy(false)
                              }
                            }}
                          >
                            Review draft
                          </Button>
                        )}
                      </Card>
                    ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No requests for this tool yet.</p>
              )}
            </QueryState>
          </section>
          {operation === 'Requirements' && (
            <section className="mt-10 space-y-4">
              <h2 className="text-lg font-semibold">Approved requirements</h2>
              <QueryState query={requirements}>
                {requirements.data?.length ? (
                  requirements.data.map((document, index) => (
                    <details key={document.id} className="rounded-xl border bg-card p-5">
                      <summary className="cursor-pointer text-sm font-medium">
                        Version {requirements.data.length - index} · Approved by{' '}
                        {document.approvedBy}
                      </summary>
                      <div className="mt-5">
                        <RequirementsEditor result={document.content} editing={false} />
                        <Button asChild className="mt-5" variant="outline">
                          <Link
                            to={`/app/ai/story-generator?projectId=${projectId}&requirementsId=${document.id}`}
                          >
                            Use these requirements
                          </Link>
                        </Button>
                      </div>
                    </details>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Approved requirement versions will appear here.
                  </p>
                )}
              </QueryState>
            </section>
          )}
          {action === 'approve' && result && (
            <Modal
              open
              title={`Save approved ${operation.toLowerCase()}`}
              description="Confirm the content that will be inserted into the selected project."
              onOpenChange={(open) => {
                if (!open && !busy) setAction(null)
              }}
            >
              <p className="text-sm">
                Save{' '}
                {operation === 'Requirements'
                  ? 'this requirements document'
                  : `${selected.length} selected ${operation.toLowerCase()}`}{' '}
                to <strong>{context.data.projectName}</strong>?
              </p>
              {operation !== 'Requirements' && (
                <>
                  <ul className="list-disc space-y-1 pl-5 text-sm">
                    {suggestionItems(result)
                      .filter((item) => selected.includes(item.key))
                      .map((item) => (
                        <li key={item.key}>{item.title}</li>
                      ))}
                  </ul>
                  <FormField id="ai-actual-assignee" label="Assign approved items to">
                    <select
                      className={nativeSelectClass}
                      value={assigneeId}
                      onChange={(event) => setAssigneeId(event.target.value)}
                    >
                      <option value="">Keep unassigned</option>
                      {context.data.members.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.fullName}
                        </option>
                      ))}
                    </select>
                  </FormField>
                  {operation === 'Stories' && (
                    <FormField id="ai-actual-epic" label="Link approved stories to epic">
                      <select
                        className={nativeSelectClass}
                        value={epicId}
                        onChange={(event) => setEpicId(event.target.value)}
                      >
                        <option value="">No epic</option>
                        {context.data.epics
                          .filter((epic) => epic.status !== 'Completed')
                          .map((epic) => (
                            <option key={epic.id} value={epic.id}>
                              {epic.title}
                            </option>
                          ))}
                      </select>
                    </FormField>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Roles and estimates are suggestions. Assignments are applied only as selected
                    here.
                  </p>
                </>
              )}
              {error && (
                <p role="alert" className="whitespace-pre-wrap text-sm text-destructive">
                  {error}
                </p>
              )}
              <Button loading={busy} onClick={approve}>
                Confirm and save to project
              </Button>
            </Modal>
          )}
          {action === 'reject' && draft && (
            <Modal
              open
              title="Reject AI draft"
              description="The draft will be discarded without adding project work."
              onOpenChange={(open) => {
                if (!open && !busy) setAction(null)
              }}
            >
              <Button
                variant="destructive"
                loading={busy}
                onClick={async () => {
                  setBusy(true)
                  try {
                    const rejected = await aiApi.reject(projectId, draft.id, draft.version)
                    load(rejected)
                    setAction(null)
                    await refresh()
                    toast.success('Draft rejected.')
                  } catch (reason) {
                    setError(
                      reason instanceof Error ? reason.message : 'Rejection failed. Try again.',
                    )
                  } finally {
                    setBusy(false)
                  }
                }}
              >
                Confirm rejection
              </Button>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </Modal>
          )}
          {action === 'regenerate' && (
            <Modal
              open
              title="Regenerate AI draft"
              description="Generate a new draft from the current input. Unsaved edits will be replaced; existing project work stays as it is."
              onOpenChange={(open) => {
                if (!open) setAction(null)
              }}
            >
              <Button onClick={generate}>Confirm regeneration</Button>
            </Modal>
          )}
        </>
      )}
    </QueryState>
  )
}
export default function AiWorkspacePage({ operation }: { operation: AiOperation }) {
  const [params, setParams] = useSearchParams()
  const projectId = params.get('projectId') || ''
  const { activeWorkspaceId, isPending } = useWorkspace()
  const [search, setSearch] = useState('')
  const projects = useInfiniteQuery({
    queryKey: ['management', 'ai-projects', activeWorkspaceId, search],
    initialPageParam: 1,
    enabled: !isPending && !!activeWorkspaceId,
    queryFn: ({ pageParam }) =>
      managementApi.projects({
        workspaceId: activeWorkspaceId,
        search,
        page: pageParam,
        pageSize: 100,
      }),
    getNextPageParam: (last) =>
      last.page * last.pageSize < last.totalCount ? last.page + 1 : undefined,
  })
  const items = projects.data?.pages.flatMap((page) => page.items) || []
  return (
    <PageContainer>
      <PageHeader
        eyebrow="AI workspace"
        title={modes[operation][0]}
        description={modes[operation][1]}
      />
      <nav aria-label="AI tools" className="mb-6 flex flex-wrap gap-3">
        {Object.entries(modes).map(([mode, [label, , path]]) => (
          <Button key={mode} asChild variant={operation === mode ? 'default' : 'outline'}>
            <Link to={`/app/ai/${path}${projectId ? `?projectId=${projectId}` : ''}`}>{label}</Link>
          </Button>
        ))}
      </nav>
      <Card className="mb-6 space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="ai-project-search" label="Find project">
            <Input
              placeholder="Search projects"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </FormField>
          <FormField id="ai-project" label="Project" required>
            <select
              className={nativeSelectClass}
              value={projectId}
              onChange={(event) =>
                setParams(event.target.value ? { projectId: event.target.value } : {})
              }
            >
              <option value="">Choose a project</option>
              {projectId && !items.some((project) => project.id === projectId) && (
                <option value={projectId}>Selected project</option>
              )}
              {items.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        {projects.hasNextPage && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => projects.fetchNextPage()}
            loading={projects.isFetchingNextPage}
          >
            Load more projects
          </Button>
        )}
        {projects.isError && (
          <p role="alert" className="text-sm text-destructive">
            {projects.error.message}
          </p>
        )}
      </Card>
      {projectId ? (
        <AiProjectWorkspace
          key={`${projectId}-${operation}`}
          projectId={projectId}
          operation={operation}
          initialRequirementsId={params.get('requirementsId')}
        />
      ) : (
        <Card className="p-8 text-center">
          <Sparkles className="mx-auto mb-4 size-8 text-primary" />
          <p className="text-sm text-muted-foreground">
            Choose a project to generate and review AI suggestions.
          </p>
          <Button asChild variant="outline" className="mt-5">
            <Link to="/app/projects/create">Create project</Link>
          </Button>
        </Card>
      )}
    </PageContainer>
  )
}
