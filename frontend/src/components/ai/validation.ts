import { z } from 'zod'
import { suggestionItems, type AiOperation } from '@/types/ai.ts'
const text = z.string().trim().min(2).max(2000)
const list = (minimum = 0, maximum = 30) => z.array(text).min(minimum).max(maximum)
const key = z.string().regex(/^[A-Z][1-9][0-9]{0,2}$/)
const requirements = z
  .object({
    projectOverview: text,
    problemStatement: text,
    targetUsers: list(1),
    mainObjectives: list(1),
    functionalRequirements: list(1),
    nonFunctionalRequirements: list(1),
    coreFeatures: list(1),
    assumptions: list(),
    dependencies: list(),
    potentialRisks: list(),
    clarifyingQuestions: list(),
  })
  .strict()
const story = z
  .object({
    key,
    title: text.max(200),
    description: z
      .string()
      .min(10)
      .max(4000)
      .regex(
        /^As a .+, I want .+, so that .+$/s,
        'Use: As a [user], I want [feature], so that [benefit].',
      ),
    userRole: text.max(120),
    priority: z.enum(['Low', 'Medium', 'High', 'Critical']),
    suggestedStoryPoints: z.number().int().min(0).max(100),
    acceptanceCriteria: list(1, 20),
    dependencies: z.array(key).max(12),
  })
  .strict()
const task = z
  .object({
    key,
    title: text.max(200),
    description: z.string().trim().min(2).max(4000),
    suggestedAssigneeRole: text.max(120),
    estimatedHours: z.number().min(0.25).max(1000),
    dependencies: z.array(key).max(12),
    requiredSkills: z.array(text.max(200)).max(20),
  })
  .strict()
export function validateDraft(
  operation: AiOperation,
  result: unknown,
  selected: string[],
): string | null {
  const schema =
    operation === 'Requirements'
      ? requirements
      : operation === 'Stories'
        ? z.object({ stories: z.array(story).min(1).max(12) }).strict()
        : z.object({ tasks: z.array(task).min(1).max(12) }).strict()
  const parsed = schema.safeParse(result)
  if (!parsed.success)
    return parsed.error.issues
      .map((issue) => `${issue.path.join(' → ')}: ${issue.message}`)
      .join('\n')
  if (operation === 'Requirements') return null
  const items = suggestionItems(parsed.data),
    keys = items.map((item) => item.key)
  if (new Set(keys).size !== keys.length) return 'Each suggestion must have a unique reference.'
  const visiting = new Set<string>(),
    done = new Set<string>()
  const visit = (id: string): boolean => {
    if (done.has(id)) return true
    if (visiting.has(id)) return false
    visiting.add(id)
    const item = items.find((entry) => entry.key === id)
    if (
      !item ||
      new Set(item.dependencies).size !== item.dependencies.length ||
      item.dependencies.some((dependency) => !keys.includes(dependency) || !visit(dependency))
    )
      return false
    visiting.delete(id)
    done.add(id)
    return true
  }
  if (keys.some((id) => !visit(id)))
    return 'Dependencies must reference this draft and must not form a cycle.'
  if (!selected.length) return 'Select the suggestions you want to approve.'
  if (new Set(selected).size !== selected.length || selected.some((id) => !keys.includes(id)))
    return 'Select valid suggestions from this draft.'
  if (
    items.some(
      (item) =>
        selected.includes(item.key) &&
        item.dependencies.some((dependency) => !selected.includes(dependency)),
    )
  )
    return 'Select prerequisite suggestions too, or edit/remove those dependencies.'
  return null
}
