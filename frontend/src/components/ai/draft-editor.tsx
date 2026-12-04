import { Badge } from '@/components/ui/badge.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Card } from '@/components/ui/card.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { nativeSelectClass } from '@/components/management/hooks.js'
import {
  suggestionItems,
  type RequirementsDraft,
  type SuggestionsDraft,
  type StorySuggestion,
  type TaskSuggestion,
} from '@/types/ai.ts'
import type { Dispatch, SetStateAction } from 'react'

const requirementFields = [
  ['projectOverview', 'Project overview'],
  ['problemStatement', 'Problem statement'],
  ['targetUsers', 'Target users'],
  ['mainObjectives', 'Main objectives'],
  ['functionalRequirements', 'Functional requirements'],
  ['nonFunctionalRequirements', 'Non-functional requirements'],
  ['coreFeatures', 'Core features'],
  ['assumptions', 'Assumptions'],
  ['dependencies', 'Dependencies'],
  ['potentialRisks', 'Potential risks'],
  ['clarifyingQuestions', 'Clarifying questions'],
] as const
const lines = (value: string) => (value.trim() ? value.split('\n') : [])
function Field<T extends string | string[]>({
  name,
  label,
  value,
  editing,
  onChange = () => {},
  multiline = false,
}: {
  name: string
  label: string
  value: T
  editing: boolean
  onChange?: (value: T) => void
  multiline?: boolean
}) {
  if (!editing)
    return (
      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">{label}</p>
        {Array.isArray(value) ? (
          value.length ? (
            <ul className="list-disc space-y-2 pl-5 text-sm leading-6">
              {value.map((item, index) => (
                <li key={index} className="break-words">
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">None suggested.</p>
          )
        ) : (
          <p className="whitespace-pre-wrap break-words text-sm leading-6">{value}</p>
        )}
      </div>
    )
  const array = Array.isArray(value)
  return (
    <FormField id={name} label={label}>
      {array || multiline ? (
        <Textarea
          rows={array ? 5 : 3}
          value={array ? value.join('\n') : value}
          onChange={(event) =>
            onChange((array ? lines(event.target.value) : event.target.value) as T)
          }
        />
      ) : (
        <Input value={value} onChange={(event) => onChange(event.target.value as T)} />
      )}
    </FormField>
  )
}
export function RequirementsEditor({
  result,
  editing,
  onChange = () => {},
}: {
  result: RequirementsDraft
  editing: boolean
  onChange?: (result: RequirementsDraft) => void
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {requirementFields.map(([key, label]) => (
        <Card key={key} className="p-5">
          <Field
            name={`ai-${key}`}
            label={label}
            value={result[key]}
            editing={editing}
            multiline
            onChange={(value) => onChange({ ...result, [key]: value })}
          />
        </Card>
      ))}
    </div>
  )
}
export function SuggestionsEditor({
  operation,
  result,
  editing,
  onChange,
  selected,
  setSelected,
  canSelect,
}: {
  operation: 'Stories' | 'Tasks'
  result: SuggestionsDraft
  editing: boolean
  onChange: (result: SuggestionsDraft) => void
  selected: string[]
  setSelected: Dispatch<SetStateAction<string[]>>
  canSelect: boolean
}) {
  const kind = operation === 'Stories' ? 'stories' : 'tasks'
  const items = suggestionItems(result)
  const change = (
    index: number,
    field: keyof StorySuggestion | keyof TaskSuggestion,
    value: string | string[] | number,
  ) =>
    onChange({
      ...result,
      [kind]: items.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    })
  return (
    <div className="space-y-5">
      {items.map((item, index) => (
        <Card key={item.key} className="space-y-5 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <h3 className="break-words font-semibold">{item.title}</h3>
            {canSelect && (
              <label className="flex shrink-0 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  aria-label={`Select ${item.title}`}
                  checked={selected.includes(item.key)}
                  onChange={(event) =>
                    setSelected((keys) =>
                      event.target.checked
                        ? [...keys, item.key]
                        : keys.filter((key) => key !== item.key),
                    )
                  }
                />
                Select
              </label>
            )}
          </div>
          <Field
            name={`ai-title-${index}`}
            label="Title"
            value={item.title}
            editing={editing}
            onChange={(value) => change(index, 'title', value)}
          />
          <Field
            name={`ai-description-${index}`}
            label="Description"
            value={item.description}
            editing={editing}
            multiline
            onChange={(value) => change(index, 'description', value)}
          />
          {'userRole' in item ? (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field
                  name={`ai-role-${index}`}
                  label="User role"
                  value={item.userRole}
                  editing={editing}
                  onChange={(value) => change(index, 'userRole', value)}
                />
                {editing ? (
                  <>
                    <FormField id={`ai-priority-${index}`} label="Priority">
                      <select
                        className={nativeSelectClass}
                        value={item.priority}
                        onChange={(event) => change(index, 'priority', event.target.value)}
                      >
                        {['Low', 'Medium', 'High', 'Critical'].map((priority) => (
                          <option key={priority}>{priority}</option>
                        ))}
                      </select>
                    </FormField>
                    <FormField id={`ai-points-${index}`} label="Suggested story points">
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        value={item.suggestedStoryPoints}
                        onChange={(event) =>
                          change(
                            index,
                            'suggestedStoryPoints',
                            event.target.value === '' ? '' : Number(event.target.value),
                          )
                        }
                      />
                    </FormField>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="mb-2 text-xs text-muted-foreground">Priority</p>
                      <Badge variant="outline">{item.priority}</Badge>
                    </div>
                    <div>
                      <p className="mb-2 text-xs text-muted-foreground">Suggested estimate</p>
                      <Badge variant="outline">{item.suggestedStoryPoints} points</Badge>
                    </div>
                  </>
                )}
              </div>
              <Field
                name={`ai-criteria-${index}`}
                label="Acceptance criteria"
                value={item.acceptanceCriteria}
                editing={editing}
                onChange={(value) => change(index, 'acceptanceCriteria', value)}
              />
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  name={`ai-assignee-role-${index}`}
                  label="Suggested assignee role"
                  value={item.suggestedAssigneeRole}
                  editing={editing}
                  onChange={(value) => change(index, 'suggestedAssigneeRole', value)}
                />
                {editing ? (
                  <FormField id={`ai-hours-${index}`} label="Estimated hours">
                    <Input
                      type="number"
                      min="0.25"
                      max="1000"
                      step="0.25"
                      value={item.estimatedHours}
                      onChange={(event) =>
                        change(
                          index,
                          'estimatedHours',
                          event.target.value === '' ? '' : Number(event.target.value),
                        )
                      }
                    />
                  </FormField>
                ) : (
                  <div>
                    <p className="mb-2 text-xs text-muted-foreground">Estimated hours</p>
                    <Badge variant="outline">{item.estimatedHours} hours</Badge>
                  </div>
                )}
              </div>
              <Field
                name={`ai-skills-${index}`}
                label="Required skills"
                value={item.requiredSkills}
                editing={editing}
                onChange={(value) => change(index, 'requiredSkills', value)}
              />
            </>
          )}
          {editing ? (
            <FormField
              id={`ai-dependencies-${index}`}
              label="Dependencies"
              hint="Choose prerequisites from this draft; keep the dependency chain free of cycles."
            >
              <select
                multiple
                className={`${nativeSelectClass} h-28`}
                value={item.dependencies}
                onChange={(event) =>
                  change(
                    index,
                    'dependencies',
                    Array.from(event.target.selectedOptions, (option) => option.value),
                  )
                }
              >
                {items
                  .filter((other) => other.key !== item.key)
                  .map((other) => (
                    <option key={other.key} value={other.key}>
                      {other.title}
                    </option>
                  ))}
              </select>
            </FormField>
          ) : (
            <Field
              name={`ai-dependencies-${index}`}
              label="Dependencies"
              value={item.dependencies.map(
                (key) => items.find((other) => other.key === key)?.title || key,
              )}
              editing={false}
            />
          )}
        </Card>
      ))}
    </div>
  )
}
