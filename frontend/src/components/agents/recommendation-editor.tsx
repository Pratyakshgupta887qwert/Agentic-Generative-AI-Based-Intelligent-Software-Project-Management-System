import { Textarea } from '@/components/ui/textarea.jsx'
import { Button } from '@/components/ui/button.jsx'
import type { AgentContext } from '@/services/agents-api.ts'

const label = (name: string) =>
  name.replace(/([A-Z])/g, ' $1').replace(/^./, (char) => char.toUpperCase())
export function RecommendationEditor({
  value,
  onChange,
  editing,
  context,
}: {
  value: Record<string, unknown>
  onChange: (value: Record<string, unknown>) => void
  editing: boolean
  context: AgentContext
}) {
  const choices = (name: string): { id: string; text: string }[] => {
    if (name === 'evidenceIds')
      return context.evidence.map((item) => ({ id: item.id, text: item.description }))
    if (name === 'storyIds')
      return context.stories
        .filter(
          (item) =>
            item.status !== 'Done' &&
            item.storyPoints !== null &&
            (!item.sprintId || item.sprintId === context.sprint?.id),
        )
        .map((item) => ({ id: item.id, text: `${item.title} · ${item.storyPoints} points` }))
    if (name === 'dependencies')
      return ((value.stories || []) as { key: string; title: string }[]).map((item) => ({
        id: item.key,
        text: `${item.key} · ${item.title}`,
      }))
    if (name === 'epicKey')
      return ((value.epics || []) as { key: string; title: string }[]).map((item) => ({
        id: item.key,
        text: `${item.key} · ${item.title}`,
      }))
    return []
  }
  const render = (name: string, item: unknown, change: (value: unknown) => void, path: string) => {
    if (
      Array.isArray(item) &&
      item.every((entry) => typeof entry === 'string') &&
      ![
        'epics',
        'stories',
        'actions',
        'risks',
        'reasons',
        'wentWell',
        'didNotGoWell',
        'improvements',
        'recurringProblems',
      ].includes(name)
    ) {
      const options = choices(name)
      const references = ['evidenceIds', 'storyIds', 'dependencies'].includes(name)
      return (
        <div className="space-y-2" key={path}>
          <p className="text-sm font-semibold">{label(name)}</p>
          {editing ? (
            references ? (
              <select
                aria-label={label(name)}
                multiple
                className="min-h-28 w-full rounded-lg border bg-background p-2 text-sm"
                value={item as string[]}
                onChange={(event) =>
                  change(Array.from(event.target.selectedOptions).map((option) => option.value))
                }
              >
                {options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.text}
                  </option>
                ))}
              </select>
            ) : (
              <Textarea
                aria-label={label(name)}
                value={(item as string[]).join('\n')}
                rows={Math.max(2, Math.min(6, item.length))}
                onChange={(event) =>
                  change(event.target.value ? event.target.value.split('\n') : [])
                }
                placeholder="One item per line"
              />
            )
          ) : item.length ? (
            <ul className="space-y-2 text-sm leading-6">
              {(item as string[]).map((entry, index) => (
                <li
                  key={`${entry}-${index}`}
                  className="break-words rounded-lg bg-muted/40 px-3 py-2"
                >
                  {options.find((option) => option.id === entry)?.text || entry}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No items suggested.</p>
          )}
        </div>
      )
    }
    if (Array.isArray(item))
      return (
        <div className="space-y-3" key={path}>
          <p className="text-sm font-semibold">{label(name)}</p>
          {item.map((entry, index) => (
            <div key={index} className="space-y-4 rounded-xl border p-4">
              {Object.entries(entry as Record<string, unknown>).map(([key, child]) =>
                render(
                  key,
                  child,
                  (next) =>
                    change(
                      item.map((previous, position) =>
                        position === index ? { ...entry, [key]: next } : previous,
                      ),
                    ),
                  `${path}-${index}-${key}`,
                ),
              )}
              {editing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => change(item.filter((_, position) => position !== index))}
                >
                  Remove {label(name).replace(/s$/, '')}
                </Button>
              )}
            </div>
          ))}
          {!item.length && (
            <p className="text-sm text-muted-foreground">
              No observations supported by the available evidence.
            </p>
          )}
        </div>
      )
    if (typeof item === 'string') {
      const options = choices(name)
      return (
        <div className="space-y-2" key={path}>
          <p className="text-xs font-semibold text-muted-foreground">{label(name)}</p>
          {editing && name !== 'key' ? (
            options.length || name === 'priority' ? (
              <select
                aria-label={label(name)}
                className="w-full rounded-lg border bg-background p-2 text-sm"
                value={item}
                onChange={(event) => change(event.target.value)}
              >
                {(name === 'priority'
                  ? ['Low', 'Medium', 'High', 'Critical'].map((priority) => ({
                      id: priority,
                      text: priority,
                    }))
                  : options
                ).map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.text}
                  </option>
                ))}
              </select>
            ) : (
              <Textarea
                aria-label={label(name)}
                value={item}
                rows={2}
                maxLength={name === 'title' ? 200 : name === 'description' ? 4000 : 2000}
                onChange={(event) => change(event.target.value)}
              />
            )
          ) : (
            <p className="whitespace-pre-wrap break-words text-sm leading-6">{item}</p>
          )}
        </div>
      )
    }
    return null
  }
  return (
    <div className="space-y-6">
      {Object.entries(value).map(([name, item]) =>
        render(name, item, (next) => onChange({ ...value, [name]: next }), name),
      )}
    </div>
  )
}
