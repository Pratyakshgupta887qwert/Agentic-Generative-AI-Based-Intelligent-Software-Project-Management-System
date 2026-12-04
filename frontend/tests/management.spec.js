import { test, expect as sharedExpect, noOverflow, authenticate, apiBase } from './fixtures.js'
const expect = sharedExpect.configure({ timeout: 15000 })

test('workspaces, teams, invitations, projects and dashboard work through real APIs', async ({
  page,
  browser,
}) => {
  test.setTimeout(240000)
  await authenticate(page)
  await page.goto('/app/dashboard')
  await expect(page.getByTestId('total-workspaces')).toHaveText('0')
  await expect(page.getByTestId('total-projects')).toHaveText('0')
  await page.goto('/app/workspaces')
  await page.getByRole('button', { name: 'Create workspace', exact: true }).first().click()
  const workspaceDialog = page.getByRole('dialog', { name: 'Create workspace', exact: true })
  const workspaceName = `Delivery ${Date.now()}`
  await workspaceDialog.getByLabel(/^Name/).fill(workspaceName)
  await workspaceDialog.getByLabel('Description').fill('A real shared delivery workspace')
  await workspaceDialog.getByRole('button', { name: 'Create workspace', exact: true }).click()
  await expect(page.getByRole('link', { name: workspaceName, exact: true })).toBeVisible()
  await page.getByRole('link', { name: workspaceName, exact: true }).click()
  const workspaceId = page.url().split('/').pop()
  await page.goto('/app/teams')
  await page.getByRole('button', { name: 'Create team', exact: true }).first().click()
  const teamDialog = page.getByRole('dialog', { name: 'Create team', exact: true })
  await teamDialog.getByLabel(/^Name/).fill('Delivery team')
  await teamDialog.getByLabel('Description').fill('The delivery team')
  await teamDialog.getByRole('button', { name: 'Create team', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Delivery team', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'View members', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Delivery team', exact: true })).toContainText(
    'Browser Test User',
  )
  await page.keyboard.press('Escape')
  const inviteeContext = await browser.newContext({ baseURL: 'http://localhost:4174' })
  try {
    const inviteePage = await inviteeContext.newPage()
    const invitee = await authenticate(inviteePage)
    await page.goto(`/app/workspaces/${workspaceId}`)
    await page.getByRole('button', { name: 'Invite', exact: true }).click()
    const inviteDialog = page.getByRole('dialog', { name: 'Invite to workspace', exact: true })
    await inviteDialog.getByLabel('Email address').fill(invitee.email)
    await inviteDialog.getByLabel('Add to team').selectOption({ label: 'Delivery team' })
    await inviteDialog.getByRole('button', { name: 'Send invitation', exact: true }).click()
    await expect(page.getByText(invitee.email, { exact: true }).first()).toBeVisible()
    const preview = await page.request.get(
      `${apiBase}/api/invitations/development/link?workspaceId=${workspaceId}&email=${encodeURIComponent(invitee.email)}`,
    )
    expect(preview.status()).toBe(200)
    await inviteePage.goto((await preview.json()).data.invitationLink)
    await expect(
      inviteePage.getByRole('heading', { name: `Join ${workspaceName}`, exact: true }),
    ).toBeVisible()
    await expect(inviteePage).not.toHaveURL(/#token=/)
    await inviteePage.getByRole('button', { name: 'Accept invitation', exact: true }).click()
    await expect(inviteePage.getByRole('status')).toContainText('Invitation accepted.')
    await page.reload()
    await expect(page.getByText(invitee.email, { exact: true }).first()).toBeVisible()
    await page.goto('/app/projects/create')
    await page.getByLabel('Project name').fill('Release planning')
    await page.getByLabel('Description').fill('Deliver the first release')
    await page.getByLabel('Project goals').fill('Release a tested, working product')
    await page.getByLabel('Team', { exact: true }).selectOption({ label: 'Delivery team' })
    await page.getByLabel('Status').selectOption('Active')
    await page.getByLabel('Workflow preference').selectOption('Kanban')
    await page.getByRole('button', { name: 'Create project', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Release planning', exact: true })).toBeVisible()
    const projectId = page.url().split('/').pop()
    await expect(page.getByText('Release a tested, working product', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Edit project', exact: true }).click()
    const projectDialog = page.getByRole('dialog', { name: 'Edit project', exact: true })
    await projectDialog.getByLabel('Project name').fill('Updated release')
    await projectDialog.getByRole('button', { name: 'Save project', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Updated release', exact: true })).toBeVisible()
    await page.goto('/app/projects')
    await page.getByLabel('Search projects').fill('Updated release')
    await page.getByLabel('Filter projects by status').selectOption('Active')
    await expect(page.getByRole('heading', { name: 'Updated release', exact: true })).toBeVisible()
    await page.goto('/app/dashboard')
    await expect(page.getByTestId('total-projects')).toHaveText('1')
    await expect(page.getByTestId('active-projects')).toHaveText('1')
    await expect(page.getByTestId('tasks-assigned-to-you')).toHaveText('0')
    await page.screenshot({
      path: `artifacts/milestone-5/dashboard-${test.info().project.name}.png`,
      fullPage: true,
    })
    await noOverflow(page)
    await page.goto('/app/workspaces')
    await page.getByRole('button', { name: 'Create workspace', exact: true }).first().click()
    const secondDialog = page.getByRole('dialog', { name: 'Create workspace', exact: true })
    await secondDialog.getByLabel(/^Name/).fill('Another workspace')
    await secondDialog.getByRole('button', { name: 'Create workspace', exact: true }).click()
    await expect(page.getByRole('link', { name: 'Another workspace', exact: true })).toBeVisible()
    if (test.info().project.name === 'mobile')
      await page.getByRole('button', { name: 'Open workspace navigation' }).click()
    await expect(page.getByRole('combobox', { name: 'Switch workspace' })).toHaveValue(workspaceId)
    await page
      .getByRole('combobox', { name: 'Switch workspace' })
      .selectOption({ label: 'Another workspace' })
    if (test.info().project.name === 'mobile') await page.keyboard.press('Escape')
    await page.goto('/app/dashboard')
    await expect(page.getByTestId('total-projects')).toHaveText('0')
    if (test.info().project.name === 'mobile')
      await page.getByRole('button', { name: 'Open workspace navigation' }).click()
    await page
      .getByRole('combobox', { name: 'Switch workspace' })
      .selectOption({ label: workspaceName })
    if (test.info().project.name === 'mobile') await page.keyboard.press('Escape')
    await page.goto(`/app/projects/${projectId}`)
    await page.getByRole('button', { name: 'Archive project', exact: true }).click()
    await expect(page.getByText('Archived', { exact: true }).first()).toBeVisible()
    await page.getByRole('button', { name: 'Delete project', exact: true }).click()
    const deletion = page.getByRole('dialog', { name: 'Delete project', exact: true })
    await expect(
      deletion.getByRole('button', { name: 'Delete project', exact: true }),
    ).toBeDisabled()
    await deletion.getByLabel('Type Updated release to confirm').fill('Updated release')
    await deletion.getByRole('button', { name: 'Delete project', exact: true }).click()
    await expect(page).toHaveURL(/\/app\/projects$/)
    await expect(
      page.getByRole('heading', { name: 'Create your first project', exact: true }),
    ).toBeVisible()
    const csrfRequest = await page.request.get(`${apiBase}/api/auth/csrf`)
    const csrf = (await csrfRequest.json()).data.token
    const teamList = await page.request.get(`${apiBase}/api/workspaces/${workspaceId}/teams`)
    const teamId = (await teamList.json()).data[0].id
    expect(
      (
        await page.request.delete(`${apiBase}/api/teams/${teamId}`, {
          headers: { 'X-CSRF-TOKEN': csrf },
          data: { confirmationName: 'Delivery team' },
        })
      ).status(),
    ).toBe(200)
    const workspaceList = await page.request.get(`${apiBase}/api/workspaces`)
    for (const workspace of (await workspaceList.json()).data)
      expect(
        (
          await page.request.delete(`${apiBase}/api/workspaces/${workspace.id}`, {
            headers: { 'X-CSRF-TOKEN': csrf },
            data: { confirmationName: workspace.name },
          })
        ).status(),
      ).toBe(200)
  } finally {
    await inviteeContext.close()
  }
})
