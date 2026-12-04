import { test, expect as sharedExpect, noOverflow, authenticate, apiBase } from './fixtures.js'
const expect = sharedExpect.configure({ timeout: 20000 })

test('Agile delivery persists from project creation through sprint completion', async ({
  page,
}) => {
  test.setTimeout(420000)
  await authenticate(page)
  await page.goto('/app/workspaces')
  await page.getByRole('button', { name: 'Create workspace', exact: true }).first().click()
  let dialog = page.getByRole('dialog', { name: 'Create workspace', exact: true })
  const workspaceName = `E2E Agile ${Date.now()}`
  await dialog.getByLabel(/^Name/).fill(workspaceName)
  await dialog.getByRole('button', { name: 'Create workspace', exact: true }).click()
  await page.getByRole('link', { name: workspaceName, exact: true }).click()
  await page.goto('/app/projects/create')
  await page.getByLabel('Project name').fill('E2E Agile release')
  await page.getByLabel('Description').fill('Verify complete core delivery without AI')
  await page.getByLabel('Project goals').fill('Deliver tested Agile work')
  await page.getByLabel('Status', { exact: true }).selectOption('Active')
  await page.getByLabel('Workflow preference').selectOption('Scrum')
  await page.getByRole('button', { name: 'Create project', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'E2E Agile release', exact: true })).toBeVisible()
  const projectId = page.url().split('/').pop()
  const root = `/app/projects/${projectId}`
  await page
    .getByRole('navigation', { name: 'Project navigation' })
    .getByRole('link', { name: 'Backlog', exact: true })
    .click()
  await page.getByRole('button', { name: 'Create epic', exact: true }).click()
  dialog = page.getByRole('dialog', { name: 'Create epic', exact: true })
  await dialog.getByLabel('Epic title').fill('Delivery foundation')
  await dialog.getByLabel('Description').fill('The complete delivery journey')
  await dialog.getByRole('button', { name: 'Create epic', exact: true }).click()
  await expect(page.getByRole('button', { name: /Delivery foundation/ })).toBeVisible()
  await page.getByRole('button', { name: 'Create story', exact: true }).click()
  dialog = page.getByRole('dialog', { name: 'Create story', exact: true })
  await dialog.getByLabel('Story title').fill('Manage delivery')
  await dialog.getByText('Use the standard user story format', { exact: true }).click()
  await dialog.getByLabel('As a', { exact: true }).fill('project member')
  await dialog.getByLabel('I want', { exact: true }).fill('persisted Agile work')
  await dialog.getByLabel('So that', { exact: true }).fill('the team can deliver reliably')
  await dialog.getByRole('button', { name: 'Use this description' }).click()
  await expect(dialog.getByLabel('Description')).toHaveValue(
    'As a project member, I want persisted Agile work, so that the team can deliver reliably.',
  )
  await dialog.getByLabel('Epic', { exact: true }).selectOption({ label: 'Delivery foundation' })
  await dialog.getByLabel('Story points').fill('5')
  await dialog.getByLabel('Assignee', { exact: true }).selectOption({ label: 'Browser Test User' })
  await dialog.getByRole('button', { name: 'Create story', exact: true }).click()
  await page.getByRole('button', { name: 'Manage delivery', exact: true }).click()
  const storyDialog = page.getByRole('dialog', { name: 'Manage delivery', exact: true })
  await storyDialog
    .getByRole('textbox', { name: 'Acceptance criterion' })
    .fill('Work survives a browser reload')
  await storyDialog.getByRole('button', { name: 'Add criterion', exact: true }).click()
  await expect(
    storyDialog.getByText('Work survives a browser reload', { exact: true }),
  ).toBeVisible()
  await storyDialog.getByRole('button', { name: 'Mark ready for planning' }).click()
  await expect(storyDialog.getByText('Ready', { exact: true })).toBeVisible()
  await storyDialog.getByRole('button', { name: 'Add task', exact: true }).click()
  dialog = page.getByRole('dialog', { name: 'Create task', exact: true })
  await dialog.getByLabel('Task title').fill('Build delivery flow')
  await dialog.getByLabel('Description').fill('Implement and verify real persisted work')
  await dialog.getByLabel('Assignee', { exact: true }).selectOption({ label: 'Browser Test User' })
  await dialog.getByLabel('Priority', { exact: true }).selectOption('High')
  await dialog.getByLabel('Estimated hours').fill('4')
  await dialog.getByLabel('Actual hours').fill('1')
  await dialog
    .getByLabel('Due date and time')
    .fill(`${new Date(Date.now() + 86400000).toISOString().slice(0, 10)}T17:00`)
  await dialog.getByRole('button', { name: 'Create task', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  await page.keyboard.press('Escape')
  await page.goto(`${root}/board`)
  await expect(
    page
      .getByTestId('column-Backlog')
      .getByRole('button', { name: 'Build delivery flow', exact: true }),
  ).toBeVisible()
  await page.getByLabel('Move Build delivery flow').selectOption('ToDo')
  await expect(
    page
      .getByTestId('column-ToDo')
      .getByRole('button', { name: 'Build delivery flow', exact: true }),
  ).toBeVisible()
  if (test.info().project.name === 'desktop') {
    await expect(page.getByLabel('Move Build delivery flow')).toBeEnabled()
    await page
      .getByTestId('column-ToDo')
      .locator('article')
      .dragTo(page.getByTestId('column-InProgress'))
  } else await page.getByLabel('Move Build delivery flow').selectOption('InProgress')
  await expect(
    page
      .getByTestId('column-InProgress')
      .getByRole('button', { name: 'Build delivery flow', exact: true }),
  ).toBeVisible()
  await page.reload()
  await expect(
    page
      .getByTestId('column-InProgress')
      .getByRole('button', { name: 'Build delivery flow', exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Build delivery flow', exact: true }).click()
  dialog = page.getByRole('dialog', { name: 'Build delivery flow', exact: true })
  await dialog.getByLabel('Comment', { exact: true }).fill('Verified persistent board state')
  await dialog.getByRole('button', { name: 'Post comment', exact: true }).click()
  await expect(dialog.getByText('Verified persistent board state', { exact: true })).toBeVisible()
  await expect(dialog.getByText(/Moved task/).first()).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByLabel('Move Build delivery flow').selectOption('InReview')
  await expect(
    page
      .getByTestId('column-InReview')
      .getByRole('button', { name: 'Build delivery flow', exact: true }),
  ).toBeVisible()
  await page.getByLabel('Move Build delivery flow').selectOption('Done')
  await expect(
    page
      .getByTestId('column-Done')
      .getByRole('button', { name: 'Build delivery flow', exact: true }),
  ).toBeVisible()
  await noOverflow(page)
  await page.screenshot({
    path: `artifacts/milestone-6/board-${test.info().project.name}.png`,
    fullPage: true,
  })
  await page.goto(`${root}/sprints`)
  await page.getByRole('button', { name: 'Create sprint', exact: true }).click()
  dialog = page.getByRole('dialog', { name: 'Create sprint', exact: true })
  await dialog.getByLabel('Sprint name').fill('First delivery sprint')
  await dialog.getByLabel('Sprint goal').fill('Deliver the working core flow')
  await dialog.getByLabel('Capacity (story points)').fill('3')
  await dialog.getByRole('button', { name: 'Create sprint', exact: true }).click()
  await page.getByRole('link', { name: 'Plan sprint', exact: true }).click()
  const sprintId = page.url().split('/').at(-2)
  await page.getByRole('button', { name: 'Select Manage delivery', exact: true }).click()
  await expect(page.getByTestId('planned-points')).toHaveText('5')
  await expect(page.getByText(/Planned work exceeds capacity by 2 points/)).toBeVisible()
  const unchanged = await page.request.get(
    `${apiBase}/api/projects/${projectId}/agile/sprints/${sprintId}`,
  )
  expect((await unchanged.json()).data.stories).toHaveLength(0)
  await page.getByRole('button', { name: 'Review sprint plan' }).click()
  dialog = page.getByRole('dialog', { name: 'Confirm sprint plan', exact: true })
  await expect(dialog.getByRole('button', { name: 'Confirm and save plan' })).toBeDisabled()
  await dialog.getByRole('checkbox', { name: 'I approve planning above sprint capacity.' }).check()
  await dialog.getByRole('button', { name: 'Confirm and save plan' }).click()
  await expect(dialog).not.toBeVisible()
  await page.reload()
  await expect(page.getByTestId('planned-points')).toHaveText('5')
  await expect(
    page.getByText('No available stories match this view.', { exact: true }),
  ).toBeVisible()
  await noOverflow(page)
  await page.screenshot({
    path: `artifacts/milestone-6/planning-${test.info().project.name}.png`,
    fullPage: true,
  })
  await page.goto(`${root}/sprints`)
  await page.getByRole('button', { name: 'Start sprint', exact: true }).click()
  dialog = page.getByRole('dialog', { name: 'Start sprint', exact: true })
  await dialog.getByRole('checkbox').check()
  await dialog.getByRole('button', { name: 'Confirm start', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  await page.getByRole('link', { name: 'Plan sprint', exact: true }).click()
  await page.getByRole('button', { name: 'Open Manage delivery', exact: true }).click()
  await storyDialog
    .getByRole('checkbox', { name: 'Complete Work survives a browser reload' })
    .check()
  await expect(
    storyDialog.getByRole('checkbox', { name: 'Complete Work survives a browser reload' }),
  ).toBeEnabled()
  await expect(
    storyDialog.getByRole('checkbox', { name: 'Complete Work survives a browser reload' }),
  ).toBeChecked()
  for (const status of ['InProgress', 'InReview', 'Done']) {
    await storyDialog.getByRole('button', { name: 'Edit story', exact: true }).click()
    dialog = page.getByRole('dialog', { name: 'Edit story', exact: true })
    await dialog.getByLabel('Status', { exact: true }).selectOption(status)
    await dialog.getByRole('button', { name: 'Save story', exact: true }).click()
    await expect(dialog).not.toBeVisible()
  }
  await expect(storyDialog.getByText('Done', { exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.goto(`${root}/sprints`)
  await page.getByRole('button', { name: 'Complete sprint', exact: true }).click()
  dialog = page.getByRole('dialog', { name: 'Complete sprint', exact: true })
  await dialog.getByRole('button', { name: 'Confirm complete', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  await expect(page.getByText('Completed', { exact: true })).toBeVisible()
  await page.goto(`${root}/reports`)
  await expect(page.getByText('Completed stories', { exact: true }).locator('..')).toContainText(
    '1',
  )
  await expect(page.getByText('Completed tasks', { exact: true }).locator('..')).toContainText('1')
  await expect(page.getByRole('row', { name: /First delivery sprint/ })).toContainText('Completed')
  await noOverflow(page)
  await page.goto(`${root}/board`)
  await expect(page.getByLabel('Move Build delivery flow')).toBeDisabled()
  const report = await page.request.get(`${apiBase}/api/projects/${projectId}/agile/reports`)
  expect((await report.json()).data).toMatchObject({
    totalStories: 1,
    completedStories: 1,
    completedTasks: 1,
    remainingStoryPoints: 0,
  })
})
