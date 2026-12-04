import { test, expect, authenticate, noOverflow, apiBase } from './fixtures.js'

async function write(page, path, data, status = 201, method = 'post') {
  const csrf = await page.request.get(`${apiBase}/api/auth/csrf`)
  const response = await page.request[method](`${apiBase}${path}`, {
    headers: { 'X-CSRF-TOKEN': (await csrf.json()).data.token },
    data,
    timeout: 240000,
  })
  expect(response.status(), await response.text()).toBe(status)
  return (await response.json()).data
}
async function data(page, path) {
  const response = await page.request.get(`${apiBase}${path}`)
  expect(response.status(), await response.text()).toBe(200)
  return (await response.json()).data
}
test('four live agents use project evidence and reviewed changes persist', async ({ page }) => {
  await authenticate(page)
  const workspace = await write(page, '/api/workspaces', {
    name: `Agent live verification ${Date.now()}`,
  })
  const project = await write(page, '/api/projects', {
    workspaceId: workspace.id,
    name: 'Agent learning platform',
    status: 'Active',
    methodology: 'Scrum',
  })
  const base = `/api/projects/${project.id}`
  const story = await write(page, `${base}/agile/stories`, {
    title: 'Student registration',
    description: 'As a student, I want to register, so that I can learn.',
    storyPoints: 3,
    priority: 'High',
  })
  const task = await write(page, `${base}/agile/tasks`, {
    title: 'Registration endpoint',
    userStoryId: story.id,
    dueDate: new Date(Date.now() - 86400000).toISOString(),
  })
  await write(
    page,
    `${base}/agents/tasks/${task.id}/blocker`,
    {
      expectedTaskVersion: task.version,
      blocked: true,
      reason: 'Awaiting identity provider access',
    },
    200,
    'put',
  )
  const today = new Date().toISOString().slice(0, 10)
  const draft = await write(page, `${base}/agile/sprints`, {
    name: 'Registration delivery',
    goal: 'Deliver student registration',
    startDate: today,
    endDate: new Date(Date.now() + 13 * 86400000).toISOString().slice(0, 10),
    capacity: 5,
  })
  await page.goto(`/app/projects/${project.id}/agents`)
  await expect(page.getByRole('heading', { name: 'Project agents', exact: true })).toBeVisible()
  await page
    .getByLabel('Product description', { exact: true })
    .fill(
      'Students register, browse courses and track completed lessons in an accessible learning platform. The approved goal is secure student registration.',
    )
  const recommendation = page.getByLabel('Agent recommendation')
  async function generate() {
    const responsePromise = page.waitForResponse(
      (response) =>
        response.url().endsWith(`${base}/agents/executions`) &&
        response.request().method() === 'POST',
      { timeout: 240000 },
    )
    await page.getByRole('button', { name: 'Generate recommendation', exact: true }).click()
    const response = await responsePromise
    expect(response.status(), await response.text()).toBe(201)
    await expect(recommendation.getByText('Pending', { exact: true })).toBeVisible({
      timeout: 240000,
    })
    const latest = (await data(page, `${base}/agents/executions`))[0]
    const execution = await data(page, `${base}/agents/executions/${latest.id}`)
    expect(execution.trace.map((step) => step.step)).toEqual([
      'prepare',
      'recommend',
      'validate',
      'finish',
    ])
    expect(execution.inputTokens).toBeGreaterThan(0)
    return execution
  }
  async function approve() {
    await page.getByRole('button', { name: 'Review and approve', exact: true }).click()
    await page
      .getByRole('dialog', { name: 'Approve recommendation', exact: true })
      .getByRole('button', { name: 'Confirm approve', exact: true })
      .click()
    await expect(recommendation.getByText('Approved', { exact: true })).toBeVisible()
  }
  async function apply() {
    await page.getByRole('button', { name: 'Apply approved changes', exact: true }).click()
    await page
      .getByRole('dialog', { name: 'Apply approved changes', exact: true })
      .getByRole('button', { name: 'Confirm apply', exact: true })
      .click()
    await expect(recommendation.getByText('Applied', { exact: true })).toBeVisible()
  }
  const requirements = await generate()
  expect((await data(page, `${base}/agile/stories`)).totalCount).toBe(1)
  await page.getByRole('button', { name: 'Edit recommendation', exact: true }).click()
  await recommendation
    .getByLabel('Title', { exact: true })
    .first()
    .fill('Reviewed student accounts')
  await page.getByRole('button', { name: 'Finish editing', exact: true }).click()
  await approve()
  expect((await data(page, `${base}/agile/stories`)).totalCount).toBe(1)
  await apply()
  expect((await data(page, `${base}/agile/stories`)).totalCount).toBeGreaterThan(1)
  expect((await data(page, `${base}/agents/executions/${requirements.id}`)).status).toBe('Applied')
  await page.getByRole('button', { name: 'Sprint planning agent', exact: false }).click()
  await page.getByLabel('Sprint', { exact: true }).selectOption(draft.id)
  const plan = await generate()
  expect(plan.output.storyIds).toEqual([story.id])
  await approve()
  await apply()
  const planned = await data(page, `${base}/agile/sprints/${draft.id}`)
  expect(planned.stories.map((item) => item.id)).toEqual([story.id])
  await page.getByRole('button', { name: 'Risk analysis agent', exact: false }).click()
  const risk = await generate()
  expect(risk.output.risks.length).toBeGreaterThan(0)
  const evidence = await data(page, `${base}/agents/context`)
  expect(evidence.metrics.blockedTasks).toBe(1)
  expect(evidence.metrics.overdueTasks).toBe(1)
  for (const item of risk.output.risks)
    expect(
      item.evidenceIds.every((id) =>
        evidence.evidence.some((fact) => fact.id === id && fact.value > 0),
      ),
    ).toBe(true)
  await approve()
  await apply()
  const started = await write(
    page,
    `${base}/agile/sprints/${draft.id}/start`,
    { expectedVersion: planned.sprint.version, confirmChanges: true },
    200,
  )
  await write(
    page,
    `${base}/agile/sprints/${draft.id}/complete`,
    { expectedVersion: started.version, confirmChanges: true, returnUnfinishedToBacklog: true },
    200,
  )
  await page.reload()
  await page.getByRole('button', { name: 'Retrospective agent', exact: false }).click()
  await page.getByLabel('Sprint', { exact: true }).selectOption(draft.id)
  await page
    .getByLabel('Your feedback', { exact: true })
    .fill('Shared: identity provider access blocked registration delivery.')
  await page.getByRole('button', { name: 'Submit feedback', exact: true }).click()
  await expect(
    page.getByText('Shared: identity provider access blocked registration delivery.', {
      exact: true,
    }),
  ).toBeVisible()
  await page.getByLabel('Your feedback', { exact: true }).fill('PRIVATE NOTE NOT TO SEND TO AI')
  await page.getByLabel('Private note', { exact: true }).check()
  await page.getByRole('button', { name: 'Submit feedback', exact: true }).click()
  await expect(page.getByText('PRIVATE NOTE NOT TO SEND TO AI', { exact: true })).toBeVisible()
  const retroContext = await data(page, `${base}/agents/context?sprintId=${draft.id}`)
  expect(retroContext.metrics.incompleteTasks).toBe(1)
  expect(JSON.stringify(retroContext.feedback)).not.toContain('PRIVATE NOTE')
  const retrospective = await generate()
  expect(JSON.stringify(retrospective.output)).not.toContain('PRIVATE NOTE')
  expect(retrospective.output.recurringProblems).toEqual([])
  await approve()
  await apply()
  await page.reload()
  const executions = await data(page, `${base}/agents/executions`)
  expect(executions).toHaveLength(4)
  expect(executions.every((item) => item.status === 'Applied')).toBe(true)
  await expect(page.getByRole('heading', { name: 'Project agents', exact: true })).toBeVisible()
  const executionHistory = page.getByRole('region', {
    name: 'Agent execution history',
    exact: true,
  })
  await expect(executionHistory.getByText('Applied', { exact: true })).toHaveCount(4)
  await executionHistory.getByRole('button', { name: /Retrospective agent/ }).click()
  await expect(recommendation.getByText('Applied', { exact: true })).toBeVisible()
  await noOverflow(page)
  await page.screenshot({
    path: `artifacts/milestone-9/agents-${test.info().project.name}.png`,
    fullPage: true,
  })
})

test.describe('Evidence history rendering', () => {
  test.use({ allowProviderFailures: true })
  test('saved evidence stays immutable and loaded history renders correctly', async ({ page }) => {
    await authenticate(page)
    const workspace = await write(page, '/api/workspaces', {
      name: `Evidence verification ${Date.now()}`,
    })
    const project = await write(page, '/api/projects', {
      workspaceId: workspace.id,
      name: 'Evidence history project',
      status: 'Active',
      methodology: 'Scrum',
    })
    const base = `/api/projects/${project.id}`
    await write(page, `${base}/agile/tasks`, {
      title: 'Original evidence task',
      dueDate: new Date(Date.now() - 86400000).toISOString(),
    })
    await page.goto(`/app/projects/${project.id}/agents`)
    await expect(page.getByRole('heading', { name: 'Project agents', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Risk analysis agent', exact: false }).click()
    const generationResponse = page.waitForResponse(
      (response) =>
        response.url().endsWith(`${base}/agents/executions`) &&
        response.request().method() === 'POST',
      { timeout: 240000 },
    )
    await page.getByRole('button', { name: 'Generate recommendation', exact: true }).click()
    const response = await generationResponse
    let execution
    if (response.status() === 201) {
      execution = (await response.json()).data
    } else {
      expect([502, 503, 504]).toContain(response.status())
      const last = (await data(page, `${base}/agents/executions`))[0]
      execution = await data(page, `${base}/agents/executions/${last.id}`)
      expect(execution.status).toBe('Failed')
      expect([
        'provider_failure',
        'provider_timeout',
        'provider_unavailable',
        'provider_rate_limit',
        'provider_quota',
        'agent_timeout',
      ]).toContain(execution.errorCode)
    }
    expect(execution.context.metrics.unassignedTasks).toBe(1)
    const recommendation = page.getByLabel('Agent recommendation')
    if (execution.status === 'Pending') {
      await expect(recommendation.getByText('Pending', { exact: true })).toBeVisible()
      await page.getByRole('button', { name: 'Review and approve', exact: true }).click()
      await page
        .getByRole('dialog', { name: 'Approve recommendation', exact: true })
        .getByRole('button', { name: 'Confirm approve', exact: true })
        .click()
      await expect(recommendation.getByText('Approved', { exact: true })).toBeVisible()
      await page.getByRole('button', { name: 'Apply approved changes', exact: true }).click()
      await page
        .getByRole('dialog', { name: 'Apply approved changes', exact: true })
        .getByRole('button', { name: 'Confirm apply', exact: true })
        .click()
      await expect(recommendation.getByText('Applied', { exact: true })).toBeVisible()
    }
    await write(page, `${base}/agile/tasks`, { title: 'New work after recommendation' })
    const current = await data(page, `${base}/agents/context`)
    expect(current.metrics.unassignedTasks).toBeGreaterThan(1)
    const saved = await data(page, `${base}/agents/executions/${execution.id}`)
    expect(saved.context.metrics.unassignedTasks).toBe(1)
    expect(saved.context.project.id).toBe(project.id)
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Project agents', exact: true })).toBeVisible()
    const history = page.getByRole('region', { name: 'Agent execution history', exact: true })
    await expect(history.getByText(saved.status, { exact: true })).toHaveCount(1)
    await history.getByRole('button', { name: /Risk analysis agent/ }).click()
    await expect(recommendation.getByText(saved.status, { exact: true })).toBeVisible()
    const evidence = page.getByRole('region', { name: 'Verified project evidence', exact: true })
    await expect(
      evidence.getByRole('heading', { name: 'Evidence used by this recommendation', exact: true }),
    ).toBeVisible()
    await expect(
      evidence.getByText('Unassigned Tasks', { exact: true }).locator('..').locator('dd'),
    ).toHaveText('1')
    await noOverflow(page)
    await page.screenshot({
      path: `artifacts/milestone-9/evidence-${test.info().project.name}.png`,
      fullPage: true,
    })
  })
})
