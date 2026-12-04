import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useWorkspace } from '@/contexts/workspace-context.js'
import { managementApi } from '@/services/management-api.js'
import { FormField } from '@/components/common/form-field.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { nativeSelectClass, statusNames, useManagementQuery } from './hooks.js'

const schema = z
  .object({
    name: z.string().trim().min(2, 'Use at least two characters.').max(100),
    description: z.string().max(4000),
    goals: z.string().max(4000),
    workspaceId: z.uuid('Choose a workspace.'),
    teamId: z.string(),
    status: z.enum(['Planning', 'Active', 'OnHold', 'Completed', 'Archived']),
    methodology: z.enum(['Scrum', 'Kanban']),
    startDate: z.string(),
    endDate: z.string(),
  })
  .refine((values) => !values.startDate || !values.endDate || values.endDate >= values.startDate, {
    path: ['endDate'],
    message: 'End date must be on or after the start date.',
  })
export function ProjectForm({ initial, preferredWorkspaceId, onSubmit }) {
  const { workspaces, activeWorkspaceId } = useWorkspace()
  const editableWorkspaces = workspaces.filter((workspace) => workspace.role !== 'Viewer')
  const defaultWorkspaceId =
    initial?.workspaceId ||
    editableWorkspaces.find(
      (workspace) => workspace.id === (preferredWorkspaceId || activeWorkspaceId),
    )?.id ||
    editableWorkspaces[0]?.id ||
    ''
  const [error, setError] = useState('')
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initial?.name || '',
      description: initial?.description || '',
      goals: initial?.goals || '',
      workspaceId: defaultWorkspaceId,
      teamId: initial?.teamId || '',
      status: initial?.status || 'Planning',
      methodology: initial?.methodology || 'Scrum',
      startDate: initial?.startDate || '',
      endDate: initial?.endDate || '',
    },
  })
  const workspaceId = useWatch({ control, name: 'workspaceId' })
  const teams = useManagementQuery(
    ['project-form-teams', workspaceId],
    () => managementApi.teams(workspaceId),
    !!workspaceId,
  )
  if (!editableWorkspaces.length && !initial)
    return (
      <p className="text-sm text-muted-foreground">
        You need an editable workspace to create a project.{' '}
        <Link className="text-primary underline" to="/app/workspaces">
          Create a workspace
        </Link>
        .
      </p>
    )
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(async (values) => {
        setError('')
        try {
          await onSubmit({
            ...values,
            teamId: values.teamId || null,
            startDate: values.startDate || null,
            endDate: values.endDate || null,
          })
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
      <FormField id="project-name" label="Project name" required error={errors.name?.message}>
        <Input maxLength={100} {...register('name')} />
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="project-workspace"
          label="Workspace"
          required
          error={errors.workspaceId?.message}
        >
          <select
            className={nativeSelectClass}
            {...register('workspaceId', { onChange: () => setValue('teamId', '') })}
          >
            {(initial
              ? workspaces.filter((workspace) => workspace.id === initial.workspaceId)
              : editableWorkspaces
            ).map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="project-team" label="Team">
          <select className={nativeSelectClass} disabled={teams.isPending} {...register('teamId')}>
            <option value="">No team assigned</option>
            {teams.data?.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      {teams.error && (
        <p role="alert" className="text-sm text-destructive">
          {teams.error.message}
        </p>
      )}
      <FormField id="project-description" label="Description" error={errors.description?.message}>
        <Textarea
          placeholder="Describe the problem, scope and expected outcome."
          {...register('description')}
        />
      </FormField>
      <FormField id="project-goals" label="Project goals" error={errors.goals?.message}>
        <Textarea placeholder="What will success look like?" {...register('goals')} />
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="project-status" label="Status">
          <select className={nativeSelectClass} {...register('status')}>
            {Object.entries(statusNames).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="project-methodology" label="Workflow preference">
          <select className={nativeSelectClass} {...register('methodology')}>
            <option value="Scrum">Scrum</option>
            <option value="Kanban">Kanban</option>
          </select>
        </FormField>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="project-start" label="Start date" error={errors.startDate?.message}>
          <Input type="date" {...register('startDate')} />
        </FormField>
        <FormField id="project-end" label="End date" error={errors.endDate?.message}>
          <Input type="date" {...register('endDate')} />
        </FormField>
      </div>
      <Button type="submit" loading={isSubmitting} disabled={teams.isPending || !!teams.error}>
        {initial ? 'Save project' : 'Create project'}
      </Button>
    </form>
  )
}
