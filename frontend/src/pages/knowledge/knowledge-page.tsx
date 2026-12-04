import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  BookOpen,
  FileText,
  Upload,
  RefreshCw,
  Trash2,
  Plus,
  Send,
  Download,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import { knowledgeApi } from '@/services/knowledge-api.ts'
import type { ProjectDocument, Citation } from '@/types/knowledge.ts'
import { useAgileContext } from '@/components/agile/hooks.js'
import { nativeSelectClass } from '@/components/management/hooks.js'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'

const schema = z.object({
  question: z.string().trim().min(2, 'Enter a question.').max(2000, 'Use at most 2000 characters.'),
})
type QuestionForm = z.infer<typeof schema>
const message = (error: unknown) =>
  error instanceof Error ? error.message : 'The request could not be completed.'
const suggestions = [
  'What are the main project requirements?',
  'What milestones and deadlines are documented?',
  'What risks and dependencies are mentioned?',
]

function SourceReference({
  citation,
  onDownload,
}: {
  citation: Citation
  onDownload: (id: string, name: string) => void
}) {
  return (
    <details className="rounded-lg border bg-background p-3">
      <summary className="cursor-pointer break-words text-xs font-medium">
        {citation.fileName}
        {citation.pageNumber
          ? ` · Page ${citation.pageNumber}`
          : citation.section
            ? ` · ${citation.section}`
            : ''}
      </summary>
      <blockquote className="mt-3 break-words border-l-2 pl-3 text-sm leading-6">
        {citation.excerpt}
      </blockquote>
      <Button
        variant="link"
        size="sm"
        className="mt-2 px-0"
        onClick={() => onDownload(citation.documentId, citation.fileName)}
      >
        <Download /> Download source
      </Button>
    </details>
  )
}

function ProjectKnowledge({ projectId }: { projectId: string }) {
  const cache = useQueryClient()
  const context: UseQueryResult<{ projectName: string; canContribute: boolean }> =
    useAgileContext(projectId)
  const [conversationId, setConversationId] = useState('')
  const [sending, setSending] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [action, setAction] = useState<'upload' | 'delete' | 'clear' | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [deleting, setDeleting] = useState<ProjectDocument | null>(null)
  const [confirmation, setConfirmation] = useState('')
  const form = useForm<QuestionForm>({
    resolver: zodResolver(schema),
    defaultValues: { question: '' },
  })
  const capabilities = useQuery({
    queryKey: ['knowledge', projectId, 'capabilities'],
    queryFn: () => knowledgeApi.capabilities(projectId),
    enabled: !!context.data,
    retry: false,
  })
  const documents = useQuery({
    queryKey: ['knowledge', projectId, 'documents'],
    queryFn: () => knowledgeApi.documents(projectId),
    enabled: !!context.data,
    refetchInterval: (query) =>
      query.state.data?.some((doc) => ['Queued', 'Processing'].includes(doc.processingStatus))
        ? 3000
        : false,
  })
  const conversations = useQuery({
    queryKey: ['knowledge', projectId, 'conversations'],
    queryFn: () => knowledgeApi.conversations(projectId),
    enabled: !!context.data,
  })
  const details = useQuery({
    queryKey: ['knowledge', projectId, 'conversation', conversationId],
    queryFn: () => knowledgeApi.conversation(projectId, conversationId),
    enabled: !!context.data && !!conversationId,
    refetchInterval: (query) => (query.state.data?.conversation.busy ? 3000 : false),
  })
  const refresh = () => cache.invalidateQueries({ queryKey: ['knowledge', projectId] })
  const run = async (operation: () => Promise<unknown>, success: string) => {
    setBusy(true)
    setError('')
    try {
      await operation()
      await refresh()
      toast.success(success)
      setAction(null)
    } catch (reason) {
      setError(message(reason))
    } finally {
      setBusy(false)
    }
  }
  const download = async (id: string, name: string) => {
    try {
      const blob = await knowledgeApi.download(projectId, id)
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = name
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (reason) {
      setError(message(reason))
    }
  }
  const ask = form.handleSubmit(async ({ question }) => {
    setSending(true)
    setError('')
    try {
      const answer = await knowledgeApi.ask(projectId, question, details.data?.conversation)
      cache.setQueryData(['knowledge', projectId, 'conversation', answer.conversation.id], answer)
      setConversationId(answer.conversation.id)
      form.reset()
      await refresh()
    } catch (reason) {
      setError(message(reason))
      await refresh()
    } finally {
      setSending(false)
    }
  })
  const selectFile = (value: File | undefined) => {
    setFile(null)
    setError('')
    if (!value) return
    if (!/\.(pdf|docx|txt|md|markdown)$/i.test(value.name)) {
      setError('Choose PDF, DOCX, TXT or Markdown.')
      return
    }
    if (!value.size || value.size > 10 * 1024 * 1024) {
      setError('Choose a nonempty document up to 10 MB.')
      return
    }
    setFile(value)
  }
  if (context.isPending)
    return (
      <PageContainer>
        <p role="status">Loading project knowledge…</p>
      </PageContainer>
    )
  if (context.isError)
    return (
      <PageContainer>
        <p role="alert">{context.error.message}</p>
        <Button className="mt-4" onClick={() => context.refetch()}>
          Retry
        </Button>
      </PageContainer>
    )
  const locked = sending || busy || !!details.data?.conversation.busy
  return (
    <PageContainer>
      <PageHeader
        eyebrow={context.data.projectName}
        title="Project knowledge"
        description="Ask questions grounded in your project's uploaded documents."
        actions={
          context.data.canContribute && (
            <Button
              onClick={() => {
                setFile(null)
                setError('')
                setAction('upload')
              }}
              disabled={locked}
            >
              <Upload /> Upload document
            </Button>
          )
        }
      />
      {capabilities.isError && (
        <p role="alert" className="mb-5 rounded-lg border p-4 text-sm">
          {capabilities.error.message}{' '}
          <Button variant="link" onClick={() => capabilities.refetch()}>
            Check AI service
          </Button>
        </p>
      )}
      {capabilities.data &&
        (!capabilities.data.embeddingsConfigured || !capabilities.data.llmConfigured) && (
          <p className="mb-5 rounded-lg border border-warning/40 p-4 text-sm text-warning">
            The knowledge assistant needs configured embedding and LLM credentials. Document
            processing errors will appear below.
          </p>
        )}
      {error && (
        <p role="alert" className="mb-5 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="min-w-0 p-5 sm:p-6">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <FormField id="knowledge-conversation" label="Conversation history">
              <select
                className={nativeSelectClass}
                value={conversationId}
                disabled={locked}
                onChange={(event) => setConversationId(event.target.value)}
              >
                <option value="">New conversation</option>
                {conversations.data?.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </FormField>
            <Button
              variant="outline"
              size="sm"
              disabled={locked}
              onClick={() => {
                setConversationId('')
                form.reset()
                setError('')
              }}
            >
              <Plus /> New chat
            </Button>
            {conversationId && (
              <Button
                variant="ghost"
                size="sm"
                disabled={locked || !details.data}
                onClick={() => setAction('clear')}
              >
                <Trash2 /> Clear conversation
              </Button>
            )}
          </div>
          {conversations.isError && (
            <p role="alert" className="mb-4 text-sm text-destructive">
              {conversations.error.message}
            </p>
          )}
          <section aria-label="Knowledge conversation" className="min-h-56 space-y-5">
            {conversationId && details.isPending ? (
              <p role="status">Loading conversation…</p>
            ) : details.isError ? (
              <p role="alert">{details.error.message}</p>
            ) : !details.data || !conversationId ? (
              <div className="py-8 text-center">
                <BookOpen className="mx-auto mb-4 size-9 text-primary" />
                <h2 className="font-semibold">Your project, with sources</h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
                  Upload requirements, plans or meeting notes. Answers include verified document
                  excerpts, and say when information is missing.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {suggestions.map((question) => (
                    <Button
                      key={question}
                      variant="outline"
                      size="sm"
                      className="h-auto whitespace-normal py-2 text-left"
                      onClick={() => {
                        form.setValue('question', question)
                        form.setFocus('question')
                      }}
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              details.data.messages.map((item) => (
                <article
                  key={item.id}
                  className={`rounded-xl p-4 ${item.role === 'User' ? 'ml-4 bg-primary/5 sm:ml-12' : 'border bg-muted/25'}`}
                >
                  <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                    {item.role === 'User' ? (
                      'You'
                    ) : (
                      <>
                        <Sparkles className="size-3.5" /> Knowledge assistant
                      </>
                    )}
                  </p>
                  <p className="whitespace-pre-wrap break-words text-sm leading-7">
                    {item.content}
                  </p>
                  {item.citations.length > 0 && (
                    <div className="mt-4 space-y-2" aria-label="Supporting sources">
                      <p className="text-xs font-semibold text-muted-foreground">Sources</p>
                      {item.citations.map((citation, index) => (
                        <SourceReference
                          key={`${citation.chunkId}-${index}`}
                          citation={citation}
                          onDownload={download}
                        />
                      ))}
                    </div>
                  )}
                </article>
              ))
            )}
            {(sending || details.data?.conversation.busy) && (
              <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
                <RefreshCw className="size-4 animate-spin" /> Retrieving relevant excerpts and
                preparing an answer…
              </p>
            )}
          </section>
          <form className="mt-6 space-y-3 border-t pt-5" onSubmit={ask}>
            <FormField
              id="knowledge-question"
              label="Ask about this project"
              error={form.formState.errors.question?.message}
              hint="Questions and answers are saved to your private conversation."
            >
              <Textarea
                rows={3}
                maxLength={2000}
                placeholder="What is the planned release date?"
                {...form.register('question')}
                disabled={locked}
              />
            </FormField>
            <Button
              type="submit"
              loading={sending}
              disabled={locked || (!!conversationId && (details.isPending || details.isError))}
            >
              <Send /> Ask question
            </Button>
          </form>
        </Card>
        <aside aria-label="Project documents">
          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">Documents</h2>
              <Badge variant="outline">{documents.data?.length ?? 0}</Badge>
            </div>
            {documents.isPending && (
              <p role="status" className="text-sm">
                Loading documents…
              </p>
            )}
            {documents.isError && (
              <p role="alert" className="text-sm text-destructive">
                {documents.error.message}
              </p>
            )}
            {documents.data?.length === 0 && (
              <p className="text-sm leading-6 text-muted-foreground">
                No documents yet. Upload PDF, DOCX, TXT or Markdown files up to 10 MB.
              </p>
            )}
            {documents.data?.map((doc) => (
              <article key={doc.id} className="space-y-3 rounded-lg border p-4">
                <div className="flex items-start gap-2">
                  <FileText className="mt-1 size-4 shrink-0 text-primary" />
                  <h3 className="min-w-0 break-words text-sm font-medium">{doc.fileName}</h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      doc.processingStatus === 'Ready' && !doc.needsReprocess
                        ? 'success'
                        : doc.processingStatus === 'Failed'
                          ? 'destructive'
                          : 'outline'
                    }
                  >
                    {doc.processingStatus}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {doc.fileType.toUpperCase()} · {(doc.fileSize / 1024).toFixed(1)} KB
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  By {doc.uploadedBy}
                  {doc.processingStatus === 'Ready' ? ' · Available for answers' : ''}
                </p>
                {doc.needsReprocess && (
                  <p className="text-xs text-warning">
                    Search settings changed. Reprocess to include this document in new answers.
                  </p>
                )}
                {doc.errorMessage && (
                  <p className="text-xs leading-5 text-destructive">{doc.errorMessage}</p>
                )}
                <div className="flex flex-wrap gap-1">
                  {doc.processingStatus === 'Ready' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => download(doc.id, doc.fileName)}
                    >
                      Download
                    </Button>
                  )}
                  {doc.canReprocess && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={locked}
                      onClick={() =>
                        run(
                          () => knowledgeApi.reprocess(projectId, doc),
                          'Document queued for reprocessing.',
                        )
                      }
                    >
                      <RefreshCw /> Reprocess
                    </Button>
                  )}
                  {doc.canDelete && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={locked}
                      onClick={() => {
                        setDeleting(doc)
                        setConfirmation('')
                        setError('')
                        setAction('delete')
                      }}
                    >
                      <Trash2 /> Delete
                    </Button>
                  )}
                </div>
              </article>
            ))}
            {!context.data.canContribute && (
              <p className="text-xs leading-5 text-muted-foreground">
                Your role allows reading documents and asking questions. Uploads and document
                changes require write access.
              </p>
            )}
          </Card>
        </aside>
      </div>
      {action === 'upload' && (
        <Modal
          open
          title="Upload project document"
          description="The file is stored privately and processed into searchable project knowledge."
          onOpenChange={(open) => {
            if (!open && !busy) setAction(null)
          }}
        >
          <FormField
            id="knowledge-file"
            label="Document file"
            hint="PDF, DOCX, TXT or Markdown · up to 10 MB"
            required
          >
            <Input
              type="file"
              accept=".pdf,.docx,.txt,.md,.markdown"
              onChange={(event) => selectFile(event.target.files?.[0])}
            />
          </FormField>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button
            loading={busy}
            disabled={!file}
            onClick={() =>
              file &&
              run(
                () => knowledgeApi.upload(projectId, file),
                'Document uploaded. Processing will start shortly.',
              )
            }
          >
            <Upload /> Upload and process
          </Button>
        </Modal>
      )}
      {action === 'delete' && deleting && (
        <Modal
          open
          title="Delete project document"
          description="The document and searchable chunks will be removed. Existing conversation history remains."
          onOpenChange={(open) => {
            if (!open && !busy) setAction(null)
          }}
        >
          <p className="text-sm">
            Type <strong>{deleting.fileName}</strong> to confirm.
          </p>
          <FormField id="knowledge-delete-name" label="Document name">
            <Input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
          </FormField>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button
            variant="destructive"
            loading={busy}
            disabled={confirmation !== deleting.fileName}
            onClick={() => run(() => knowledgeApi.delete(projectId, deleting), 'Document deleted.')}
          >
            Confirm document deletion
          </Button>
        </Modal>
      )}
      {action === 'clear' && details.data && (
        <Modal
          open
          title="Clear conversation"
          description="All messages and source references in this conversation will be deleted. Documents remain available."
          onOpenChange={(open) => {
            if (!open && !busy) setAction(null)
          }}
        >
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button
            variant="destructive"
            loading={busy}
            onClick={() =>
              run(async () => {
                await knowledgeApi.clear(projectId, details.data!.conversation)
                setConversationId('')
              }, 'Conversation cleared.')
            }
          >
            Confirm clear conversation
          </Button>
        </Modal>
      )}
    </PageContainer>
  )
}
export default function KnowledgePage() {
  const { projectId } = useParams()
  return projectId ? (
    <ProjectKnowledge key={projectId} projectId={projectId} />
  ) : (
    <PageContainer>
      <p role="alert">Choose a project to view knowledge.</p>
    </PageContainer>
  )
}
