import { statusNames, dateLabel } from './hooks.js'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Building2, Clock3, FolderKanban } from 'lucide-react'
import { FormField } from '@/components/common/form-field.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { EmptyState, PageSkeleton } from '@/components/common/states.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'

export function QueryState({ query, children }) {
  if (query.isPending) return <PageSkeleton />
  if (query.error)
    return (
      <Card className="p-6">
        <p role="alert" className="text-sm text-destructive">
          {query.error.message}
        </p>
        <Button variant="outline" className="mt-4" onClick={() => query.refetch()}>
          Try again
        </Button>
      </Card>
    )
  return children
}
export function NoWorkspace() {
  return (
    <Card className="p-6">
      <EmptyState
        icon={Building2}
        title="Create your first workspace"
        description="Bring your teams and projects together in one shared space."
      >
        <Button asChild>
          <Link to="/app/workspaces">Create workspace</Link>
        </Button>
      </EmptyState>
    </Card>
  )
}
const resourceSchema = z.object({
  name: z.string().trim().min(2, 'Use at least two characters.').max(100),
  description: z.string().max(4000),
})
export function ResourceForm({ initial, onSubmit, submitLabel = 'Save changes' }) {
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resourceSchema),
    defaultValues: { name: initial?.name || '', description: initial?.description || '' },
  })
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(async (values) => {
        setError('')
        try {
          await onSubmit(values)
        } catch (reason) {
          setError(reason.message)
        }
      })}
    >
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <FormField id="resource-name" label="Name" required error={errors.name?.message}>
        <Input autoFocus maxLength={100} {...register('name')} />
      </FormField>
      <FormField id="resource-description" label="Description" error={errors.description?.message}>
        <Textarea {...register('description')} />
      </FormField>
      <Button type="submit" loading={isSubmitting}>
        {submitLabel}
      </Button>
    </form>
  )
}
export function DeletionDialog({ resource, kind, onClose, onDelete, description }) {
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  return (
    <Modal
      open
      title={`Delete ${kind}`}
      description={
        description || 'This permanently removes the record. This action cannot be undone.'
      }
      onOpenChange={(open) => {
        if (!open && !pending) onClose()
      }}
    >
      <form
        className="space-y-5"
        onSubmit={async (event) => {
          event.preventDefault()
          if (confirmation !== resource.name) return
          setPending(true)
          setError('')
          try {
            await onDelete(confirmation)
            onClose()
          } catch (reason) {
            setError(reason.message)
          } finally {
            setPending(false)
          }
        }}
      >
        <FormField id="delete-confirmation" label={`Type ${resource.name} to confirm`}>
          <Input
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="off"
          />
        </FormField>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={pending} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            loading={pending}
            disabled={confirmation !== resource.name}
          >
            Delete {kind}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
export function ActivityList({ items }) {
  if (!items?.length)
    return <p className="py-8 text-center text-sm text-muted-foreground">No activity yet.</p>
  return (
    <ol className="divide-y">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3 py-4">
          <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary">
            <Clock3 className="size-3 text-primary" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="break-words text-sm leading-6">{item.message}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {item.actorName} · {new Date(item.createdAt).toLocaleString()}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
export function ProjectCards({ projects }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <Link
          key={project.id}
          to={`/app/projects/${project.id}`}
          className="group min-w-0 rounded-xl border bg-card p-5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="mb-5 flex items-center justify-between">
            <FolderKanban className="size-5 text-primary" />
            <Badge variant={project.status === 'Active' ? 'success' : 'outline'}>
              {statusNames[project.status]}
            </Badge>
          </div>
          <h2 className="truncate text-base font-semibold">{project.name}</h2>
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
            {project.description || 'No description added.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-between gap-2 border-t pt-4 text-xs text-muted-foreground">
            <span>{project.teamName || 'No team assigned'}</span>
            <span>{project.methodology}</span>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Deadline: {dateLabel(project.endDate)}
          </p>
        </Link>
      ))}
    </div>
  )
}
