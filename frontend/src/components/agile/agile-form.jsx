import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FormField } from '@/components/common/form-field.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Button } from '@/components/ui/button.jsx'
import { nativeSelectClass } from '@/components/management/hooks.js'
import { localDateTime, priorities, workStatuses, nextStatuses } from './hooks.js'

const optionalNumber = (max, integer = false) =>
  z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    (integer ? z.number().int('Use whole story points.') : z.number()).min(0).max(max).nullable(),
  )
const optionalId = z
  .string()
  .refine(
    (value) => !value || z.uuid().safeParse(value).success,
    'Choose a valid project member or item.',
  )
const title = z.string().trim().min(2, 'Use at least two characters.').max(300)
const description = z.string().max(8000)
const schemas = {
  epics: z
    .object({
      title: title.max(200),
      description,
      status: z.enum(['Planned', 'Active', 'Completed']),
      startDate: z.string(),
      targetDate: z.string(),
    })
    .refine((v) => !v.startDate || !v.targetDate || v.targetDate >= v.startDate, {
      path: ['targetDate'],
      message: 'Target date must follow start date.',
    }),
  stories: z.object({
    title: title.max(200),
    description,
    status: z.enum(Object.keys(workStatuses)),
    priority: z.enum(priorities),
    epicId: optionalId,
    assigneeId: optionalId,
    storyPoints: optionalNumber(100, true),
    allowOverCapacity: z.boolean(),
  }),
  tasks: z.object({
    title,
    description,
    status: z.enum(Object.keys(workStatuses)),
    priority: z.enum(priorities),
    userStoryId: optionalId,
    assigneeId: optionalId,
    estimatedHours: optionalNumber(100000),
    actualHours: z.coerce.number().min(0).max(100000),
    dueDate: z.string(),
  }),
  sprints: z
    .object({
      name: title.max(100),
      goal: z.string().max(4000),
      startDate: z.string().min(1, 'Choose a start date.'),
      endDate: z.string().min(1, 'Choose an end date.'),
      capacity: z.coerce.number().int().min(0).max(1000),
    })
    .refine((v) => v.endDate >= v.startDate, {
      path: ['endDate'],
      message: 'End date must follow start date.',
    }),
}
export function AgileForm({ kind, item, context, onSubmit, defaultStoryId }) {
  const [error, setError] = useState('')
  const [expectedVersion] = useState(item?.version || 0)
  const [persona, setPersona] = useState('')
  const [functionality, setFunctionality] = useState('')
  const [benefit, setBenefit] = useState('')
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schemas[kind]),
    defaultValues: {
      title: item?.title || '',
      description: item?.description || '',
      status: item?.status || (kind === 'epics' ? 'Planned' : 'Backlog'),
      priority: item?.priority || 'Medium',
      assigneeId: item?.assigneeId || '',
      epicId: item?.epicId || '',
      storyPoints: item?.storyPoints ?? '',
      allowOverCapacity: false,
      userStoryId: item?.userStoryId || defaultStoryId || '',
      estimatedHours: item?.estimatedHours ?? '',
      actualHours: item?.actualHours ?? 0,
      dueDate: localDateTime(item?.dueDate),
      name: item?.name || '',
      goal: item?.goal || '',
      startDate: item?.startDate || (kind === 'sprints' ? today : ''),
      targetDate: item?.targetDate || '',
      endDate: item?.endDate || today,
      capacity: item?.capacity ?? 40,
    },
  })
  const labels = { epics: 'Epic', stories: 'Story', tasks: 'Task', sprints: 'Sprint' }
  const submit = handleSubmit(async (values) => {
    setError('')
    const body = { ...values, expectedVersion }
    ;['epicId', 'assigneeId', 'userStoryId', 'startDate', 'targetDate', 'endDate'].forEach(
      (key) => {
        if (key in body && !body[key]) body[key] = null
      },
    )
    if ('dueDate' in body) body.dueDate = body.dueDate ? new Date(body.dueDate).toISOString() : null
    try {
      await onSubmit(body)
    } catch (reason) {
      setError(reason.message)
    }
  })
  return (
    <form noValidate className="space-y-5" onSubmit={submit}>
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <FormField
        id={`${kind}-title`}
        label={`${labels[kind]} ${kind === 'sprints' ? 'name' : 'title'}`}
        required
        error={errors.title?.message || errors.name?.message}
      >
        <Input autoFocus {...register(kind === 'sprints' ? 'name' : 'title')} />
      </FormField>
      {kind === 'stories' && (
        <details className="rounded-lg border p-3">
          <summary className="cursor-pointer text-sm font-medium">
            Use the standard user story format
          </summary>
          <div className="mt-4 space-y-3">
            <FormField id="story-persona" label="As a">
              <Input
                value={persona}
                onChange={(e) => setPersona(e.target.value)}
                placeholder="user or role"
              />
            </FormField>
            <FormField id="story-functionality" label="I want">
              <Input
                value={functionality}
                onChange={(e) => setFunctionality(e.target.value)}
                placeholder="functionality"
              />
            </FormField>
            <FormField id="story-benefit" label="So that">
              <Input
                value={benefit}
                onChange={(e) => setBenefit(e.target.value)}
                placeholder="benefit"
              />
            </FormField>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (!persona.trim() || !functionality.trim() || !benefit.trim()) {
                  setError('Complete all three story format fields.')
                  return
                }
                setValue(
                  'description',
                  `As a ${persona.trim()}, I want ${functionality.trim()}, so that ${benefit.trim()}.`,
                )
                setError('')
              }}
            >
              Use this description
            </Button>
          </div>
        </details>
      )}
      <FormField
        id={`${kind}-description`}
        label={kind === 'sprints' ? 'Sprint goal' : 'Description'}
        error={errors.description?.message || errors.goal?.message}
      >
        <Textarea {...register(kind === 'sprints' ? 'goal' : 'description')} />
      </FormField>
      {kind === 'epics' ? (
        <>
          <FormField id="epic-status" label="Epic status">
            <select className={nativeSelectClass} {...register('status')}>
              {['Planned', 'Active', 'Completed'].map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="epic-start" label="Start date">
              <Input type="date" {...register('startDate')} />
            </FormField>
            <FormField id="epic-target" label="Target date" error={errors.targetDate?.message}>
              <Input type="date" {...register('targetDate')} />
            </FormField>
          </div>
        </>
      ) : kind === 'sprints' ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="sprint-start" label="Start date" error={errors.startDate?.message}>
              <Input type="date" {...register('startDate')} />
            </FormField>
            <FormField id="sprint-end" label="End date" error={errors.endDate?.message}>
              <Input type="date" {...register('endDate')} />
            </FormField>
          </div>
          <FormField
            id="sprint-capacity"
            label="Capacity (story points)"
            error={errors.capacity?.message}
          >
            <Input type="number" min="0" max="1000" {...register('capacity')} />
          </FormField>
        </>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id={`${kind}-priority`} label="Priority">
              <select className={nativeSelectClass} {...register('priority')}>
                {priorities.map((priority) => (
                  <option key={priority}>{priority}</option>
                ))}
              </select>
            </FormField>
            <FormField id={`${kind}-status`} label="Status">
              <select className={nativeSelectClass} {...register('status')}>
                {[
                  item?.status || 'Backlog',
                  ...(nextStatuses[item?.status || 'Backlog'] || []),
                ].map((status) => (
                  <option key={status} value={status}>
                    {workStatuses[status]}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <FormField id={`${kind}-assignee`} label="Assignee" error={errors.assigneeId?.message}>
            <select className={nativeSelectClass} {...register('assigneeId')}>
              <option value="">Unassigned</option>
              {context.members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.fullName}
                </option>
              ))}
            </select>
          </FormField>
          {kind === 'stories' ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="story-epic" label="Epic">
                  <select className={nativeSelectClass} {...register('epicId')}>
                    <option value="">No epic</option>
                    {context.epics
                      .filter((epic) => epic.status !== 'Completed' || epic.id === item?.epicId)
                      .map((epic) => (
                        <option key={epic.id} value={epic.id}>
                          {epic.title}
                        </option>
                      ))}
                  </select>
                </FormField>
                <FormField
                  id="story-points"
                  label="Story points"
                  error={errors.storyPoints?.message}
                >
                  <Input type="number" min="0" max="100" step="1" {...register('storyPoints')} />
                </FormField>
              </div>
              {item?.sprintId && (
                <label className="flex gap-2 text-sm">
                  <input type="checkbox" {...register('allowOverCapacity')} />
                  Allow an estimate above sprint capacity
                </label>
              )}
            </>
          ) : (
            <>
              <FormField id="task-story" label="User story">
                <select className={nativeSelectClass} {...register('userStoryId')}>
                  <option value="">Standalone task</option>
                  {context.storyOptions.map((story) => (
                    <option key={story.id} value={story.id}>
                      {story.title}
                    </option>
                  ))}
                </select>
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  id="task-estimate"
                  label="Estimated hours"
                  error={errors.estimatedHours?.message}
                >
                  <Input type="number" min="0" step="0.25" {...register('estimatedHours')} />
                </FormField>
                <FormField
                  id="task-actual"
                  label="Actual hours"
                  error={errors.actualHours?.message}
                >
                  <Input type="number" min="0" step="0.25" {...register('actualHours')} />
                </FormField>
              </div>
              <FormField id="task-due" label="Due date and time">
                <Input type="datetime-local" {...register('dueDate')} />
              </FormField>
            </>
          )}
        </>
      )}
      <Button type="submit" loading={isSubmitting}>
        {item?.id ? `Save ${labels[kind].toLowerCase()}` : `Create ${labels[kind].toLowerCase()}`}
      </Button>
    </form>
  )
}
