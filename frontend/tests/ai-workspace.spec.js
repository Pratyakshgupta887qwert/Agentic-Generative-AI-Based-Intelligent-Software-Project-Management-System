import { test, expect as sharedExpect, authenticate, noOverflow, apiBase } from './fixtures.js'
const expect = sharedExpect.configure({ timeout: 20000 })
async function write(page, path, body) {
  const csrf = await page.request.get(`${apiBase}/api/auth/csrf`)
  const response = await page.request.post(`${apiBase}${path}`, {
    headers: { 'X-CSRF-TOKEN': (await csrf.json()).data.token },
    data: body,
  })
  expect(response.status(), await response.text()).toBe(201)
  return (await response.json()).data
}
async function project(page) {
  await authenticate(page)
  const workspace = await write(page, '/api/workspaces', {
    name: `E2E AI ${Date.now()}`,
    description: 'Real API AI verification',
  })
  return write(page, '/api/projects', {
    workspaceId: workspace.id,
    name: 'E2E AI learning platform',
    description: 'Verify reviewed AI content',
    status: 'Active',
    methodology: 'Scrum',
  })
}

test('AI pages use authenticated project data and validate inputs', async ({ page }) => {
  test.setTimeout(240000)
  await page.goto('/app/ai/requirements')
  await expect(page).toHaveURL(/\/login/)
  const created = await project(page)
  const modes = [
    ['requirements', 'Requirements analyzer'],
    ['story-generator', 'User story generator'],
    ['task-breakdown', 'Task breakdown'],
  ]
  await page.goto(`/app/ai/requirements?projectId=${created.id}`)
  for (const [, title] of modes) {
    await page
      .getByRole('navigation', { name: 'AI tools' })
      .getByRole('link', { name: title, exact: true })
      .click()
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: created.name, exact: true })).toBeVisible()
    await noOverflow(page)
  }
  await page
    .getByRole('navigation', { name: 'AI tools' })
    .getByRole('link', { name: 'Requirements analyzer', exact: true })
    .click()
  await page.getByRole('textbox', { name: 'Product idea', exact: true }).fill('short')
  const capabilities = await page.request.get(
    `${apiBase}/api/projects/${created.id}/ai/capabilities`,
  )
  expect(capabilities.status()).toBe(200)
  if ((await capabilities.json()).data.configured) {
    await page.getByRole('button', { name: 'Generate draft', exact: true }).click()
    await expect(page.getByRole('alert')).toContainText('at least 20 characters')
  }
  const history = await page.request.get(`${apiBase}/api/projects/${created.id}/ai/generations`)
  expect((await history.json()).data).toHaveLength(0)
  await page.screenshot({
    path: `artifacts/milestone-7/requirements-${test.info().project.name}.png`,
    fullPage: true,
  })
})

test('live AI requirements stories and tasks are reviewed before PostgreSQL approval', async ({
  page,
}) => {
  test.skip(
    process.env.E2E_LIVE_AI !== '1',
    'Live provider calls require E2E_LIVE_AI=1 and working API credits.',
  )
  test.setTimeout(480000)
  const created = await project(page)
  const root = `/api/projects/${created.id}`
  await page.goto(`/app/ai/requirements?projectId=${created.id}`)
  await page
    .getByRole('textbox', { name: 'Product idea', exact: true })
    .fill(
      'I want an online learning platform where students register, purchase courses, watch lessons, and track their progress. Instructors publish courses and administrators manage the catalog.',
    )
  await page.getByRole('button', { name: 'Generate draft', exact: true }).click()
  const review = page.getByRole('region', { name: 'AI draft review' })
  await expect(review).toBeVisible({ timeout: 150000 })
  expect(
    (await (await page.request.get(`${apiBase}${root}/ai/requirements`)).json()).data,
  ).toHaveLength(0)
  await review.getByRole('button', { name: 'Edit draft', exact: true }).click()
  await review
    .getByLabel('Project overview', { exact: true })
    .fill('Reviewed learning platform for students and instructors')
  await review.getByRole('button', { name: 'Review and approve', exact: true }).click()
  let dialog = page.getByRole('dialog', { name: 'Save approved requirements', exact: true })
  expect(
    (await (await page.request.get(`${apiBase}${root}/ai/requirements`)).json()).data,
  ).toHaveLength(0)
  await dialog.getByRole('button', { name: 'Confirm and save to project', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  const documents = (await (await page.request.get(`${apiBase}${root}/ai/requirements`)).json())
    .data
  expect(documents).toHaveLength(1)
  expect(documents[0].content.projectOverview).toBe(
    'Reviewed learning platform for students and instructors',
  )
  await page
    .getByRole('link', { name: 'Generate stories from these requirements', exact: true })
    .click()
  await page.getByLabel('Maximum suggestions', { exact: true }).fill('2')
  await page.getByRole('button', { name: 'Generate draft', exact: true }).click()
  await expect(review).toBeVisible({ timeout: 150000 })
  const storyCount = await review.locator('h3').count()
  expect(storyCount).toBeGreaterThan(0)
  expect(
    (await (await page.request.get(`${apiBase}${root}/agile/stories`)).json()).data.totalCount,
  ).toBe(0)
  await review.getByRole('button', { name: 'Edit draft', exact: true }).click()
  await review.getByLabel('Title', { exact: true }).first().fill('Reviewed enrollment story')
  await review.getByRole('button', { name: 'Select all suggestions', exact: true }).click()
  await review.getByRole('button', { name: 'Review and approve', exact: true }).click()
  dialog = page.getByRole('dialog', { name: 'Save approved stories', exact: true })
  await expect(dialog.getByLabel('Assign approved items to')).toHaveValue('')
  await dialog.getByRole('button', { name: 'Confirm and save to project', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  const stories = (await (await page.request.get(`${apiBase}${root}/agile/stories`)).json()).data
    .items
  expect(stories).toHaveLength(storyCount)
  expect(stories.some((story) => story.title === 'Reviewed enrollment story')).toBe(true)
  expect(
    stories.every((story) => story.assigneeId === null && story.acceptanceCriteria.length > 0),
  ).toBe(true)
  await page.getByRole('link', { name: 'Break down a story', exact: true }).click()
  await page
    .getByRole('combobox', { name: 'User story', exact: true })
    .selectOption({ label: 'Reviewed enrollment story' })
  await page.getByLabel('Maximum suggestions', { exact: true }).fill('2')
  await page.getByRole('button', { name: 'Generate draft', exact: true }).click()
  await expect(review).toBeVisible({ timeout: 150000 })
  const taskCount = await review.locator('h3').count()
  expect(taskCount).toBeGreaterThan(0)
  expect(
    (await (await page.request.get(`${apiBase}${root}/agile/tasks`)).json()).data.totalCount,
  ).toBe(0)
  await review.getByRole('button', { name: 'Edit draft', exact: true }).click()
  await review.getByLabel('Title', { exact: true }).first().fill('Reviewed implementation task')
  await review.getByRole('button', { name: 'Select all suggestions', exact: true }).click()
  await review.getByRole('button', { name: 'Review and approve', exact: true }).click()
  dialog = page.getByRole('dialog', { name: 'Save approved tasks', exact: true })
  await dialog.getByRole('button', { name: 'Confirm and save to project', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  const tasks = (await (await page.request.get(`${apiBase}${root}/agile/tasks`)).json()).data.items
  expect(tasks).toHaveLength(taskCount)
  expect(
    tasks.every((task) => task.assigneeId === null && task.userStoryId && task.estimatedHours > 0),
  ).toBe(true)
  await page.getByRole('link', { name: 'View saved tasks', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Reviewed implementation task', exact: true }),
  ).toBeVisible()
  await page.reload()
  await expect(
    page.getByRole('button', { name: 'Reviewed implementation task', exact: true }),
  ).toBeVisible()
  await noOverflow(page)
  await page.screenshot({
    path: `artifacts/milestone-7/approved-tasks-${test.info().project.name}.png`,
    fullPage: true,
  })
})
