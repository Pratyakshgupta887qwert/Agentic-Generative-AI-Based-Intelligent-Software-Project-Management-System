import { test, expect, noOverflow, authenticate } from './fixtures.js'

test('all routes load directly, use the right layout, and fit the viewport', async ({ page }) => {
  const routes = [
    ['/', /Plan Smarter/],
    ['/features', /Every part of delivery/],
    ['/pricing', /Room for every stage/],
    ['/about', /A shared plan/],
    ['/contact', /Good conversations/],
    ['/login', /Welcome back/],
    ['/register', /Make room/],
    ['/privacy', 'Privacy Policy'],
    ['/terms', 'Terms of Service'],
    ['/docs', /A guide to a clearer workflow/],
    ['/app', /Welcome back/],
    ['/app/dashboard', /Welcome back/],
    ['/app/teams', 'Teams'],
    ['/app/workspaces', 'Workspaces'],
    ['/app/projects', 'Projects'],
    ['/app/settings', 'Settings'],
    ['/app/profile', 'Profile'],
    ['/app/design-system', /Thoughtful, by default/],
    ['/missing-page', /This page took a different path/],
    ['/app/missing-page', /This page took a different path/],
  ]
  for (const [path, heading] of routes) {
    if (path === '/app') await authenticate(page)
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    await noOverflow(page)
    if (path === '/app') await expect(page).toHaveURL(/\/app\/dashboard$/)
    if (!path.startsWith('/app'))
      await expect(page.getByRole('navigation', { name: 'Footer navigation' })).toBeVisible()
  }
})

test('theme switches, persists, and follows the system', async ({ page }) => {
  await authenticate(page)
  await page.goto('/app/settings')
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await page.getByRole('button', { name: 'Dark', exact: true }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByRole('button', { name: 'Light', exact: true }).click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.getByRole('button', { name: 'System', exact: true }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await expect
    .poll(() =>
      page
        .locator('main')
        .evaluate((element) => parseFloat(getComputedStyle(element).animationDuration)),
    )
    .toBeLessThan(0.001)
})

test('sidebar navigation, collapse, and mobile focus restoration work', async ({
  page,
}, testInfo) => {
  await authenticate(page)
  await page.goto('/app/dashboard')
  if (testInfo.project.name === 'mobile') {
    const trigger = page.getByRole('button', { name: 'Open workspace navigation' })
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'Workspace navigation' })
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(trigger).toBeFocused()
    await trigger.click()
    await dialog.getByRole('link', { name: 'Projects', exact: true }).click()
    await expect(page).toHaveURL(/\/app\/projects$/)
    await expect(dialog).not.toBeVisible()
  } else {
    await page.getByRole('button', { name: 'Collapse sidebar' }).click()
    await expect
      .poll(() => page.getByTestId('desktop-sidebar').evaluate((element) => element.clientWidth))
      .toBeLessThan(100)
    await page.reload()
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
    await page
      .getByRole('navigation', { name: 'Workspace navigation', exact: true })
      .getByRole('link', { name: 'Projects', exact: true })
      .click()
    await expect(page).toHaveURL(/\/app\/projects$/)
    await page.getByRole('button', { name: 'Expand sidebar' }).click()
    await expect(page.getByRole('button', { name: 'Collapse sidebar' })).toBeVisible()
  }
  await noOverflow(page)
})

test('public navigation, search, notifications, and profile menu work', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  if (await page.getByRole('button', { name: 'Open navigation menu' }).isVisible()) {
    await page.getByRole('button', { name: 'Open navigation menu' }).click()
    await page
      .getByRole('navigation', { name: 'Mobile navigation' })
      .getByRole('link', { name: 'Features', exact: true })
      .click()
  } else {
    await page
      .getByRole('navigation', { name: 'Main navigation', exact: true })
      .getByRole('link', { name: 'Features', exact: true })
      .click()
  }
  await expect(page).toHaveURL(/\/features$/)
  await authenticate(page)
  await page.goto('/app/dashboard')
  await expect(page.getByRole('button', { name: 'Search pages', exact: true })).toBeVisible()
  await page.keyboard.press('Control+k')
  await page.getByRole('textbox', { name: 'Search workspace pages' }).fill('projects')
  await page.getByRole('dialog').getByRole('button', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveURL(/\/app\/projects$/)
  await page.getByRole('button', { name: 'Notifications', exact: true }).click()
  await expect(page.getByText('A quiet corner for updates')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Open profile menu' }).click()
  await page.getByRole('menuitem', { name: 'Profile', exact: true }).click()
  await expect(page).toHaveURL(/\/app\/profile$/)
})

test('dialogs trap focus, confirmation requires intent, and tooltips work', async ({ page }) => {
  await authenticate(page)
  await page.goto('/app/design-system')
  const trigger = page.getByRole('button', { name: 'Open dialog', exact: true })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'A little room to focus' })
  await expect(dialog).toBeVisible()
  for (let index = 0; index < 6; index++) {
    await page.keyboard.press('Tab')
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await page.getByRole('button', { name: 'Open confirmation' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(page.getByText('Confirmed 0 times in this preview.')).toBeVisible()
  await page.getByRole('button', { name: 'Open confirmation' }).click()
  await page.getByRole('button', { name: 'Confirm preview', exact: true }).click()
  await expect(page.getByText('Confirmed 1 time in this preview.')).toBeVisible()
  await page.getByRole('button', { name: 'Hover for a tip' }).focus()
  await expect(page.getByRole('tooltip')).toContainText('A small detail')
})

test('select, dropdown, tabs, table search, and pagination respond', async ({ page }) => {
  await authenticate(page)
  await page.goto('/app/design-system')
  await page.getByRole('combobox', { name: 'Example priority' }).click()
  await page.getByRole('option', { name: 'High', exact: true }).click()
  await expect(page.getByText('Selected: high')).toBeVisible()
  await page.getByRole('button', { name: 'Example dropdown menu' }).click()
  await page.getByRole('menuitem', { name: 'Edit example' }).click()
  await expect(page.getByText('Edit action preview')).toBeVisible()
  await page.getByRole('tab', { name: 'Activity', exact: true }).click()
  await expect(page.getByRole('heading', { name: "A place for what's changed." })).toBeVisible()
  const table = page.getByRole('table', { name: 'Component inventory' })
  await expect(table.getByText('Button', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Next page', exact: true }).click()
  await expect(table.getByText('Avatar', { exact: true })).toBeVisible()
  await page.getByRole('textbox', { name: 'Search component inventory' }).fill('tooltip')
  await expect(table.getByText('Tooltip', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next page', exact: true })).toBeDisabled()
  await page.getByRole('textbox', { name: 'Search component inventory' }).fill('no-such-component')
  await expect(page.getByRole('heading', { name: 'No matches found' })).toBeVisible()
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(table.getByText('Button', { exact: true })).toBeVisible()
  await noOverflow(page)
})

test('form validation, toasts, and error recovery are accessible', async ({ page }) => {
  await authenticate(page)
  await page.goto('/app/design-system')
  await page.getByRole('tab', { name: 'Forms & feedback', exact: true }).click()
  await page.getByRole('button', { name: 'Validate preview' }).click()
  await expect(page.getByRole('textbox', { name: 'Display name' })).toHaveAttribute(
    'aria-invalid',
    'true',
  )
  await page.getByRole('textbox', { name: 'Display name' }).fill('Preview User')
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('preview@example.com')
  await page.getByRole('button', { name: 'Validate preview' }).click()
  await expect(page.getByText('Form preview validated')).toBeVisible()
  await page.getByRole('button', { name: 'Try again', exact: true }).click()
  await expect(page.getByText('The preview recovered.')).toBeVisible()
  await page.getByRole('button', { name: 'Show success toast' }).click()
  await expect(page.getByText('A little success')).toBeVisible()
})

test('contact is a validated local preview and account forms allow sign in and registration', async ({
  page,
}) => {
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Preview message' }).click()
  await expect(page.getByRole('textbox', { name: 'Name', exact: true })).toHaveAttribute(
    'aria-invalid',
    'true',
  )
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Preview User')
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('preview@example.com')
  await page
    .getByRole('textbox', { name: 'Subject', exact: true })
    .fill('Interface preview question')
  await page
    .getByRole('textbox', { name: 'Message', exact: true })
    .fill('A sample message for the interface preview.')
  await page.getByRole('button', { name: 'Preview message' }).click()
  await expect(page.getByRole('dialog', { name: 'Your message preview' })).toContainText(
    'This message has not been sent.',
  )
  await page.keyboard.press('Escape')
  await page.goto('/login')
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeEnabled()
  await page.getByLabel(/^Password/).fill('sample-only')
  await page.getByRole('button', { name: 'Show password' }).click()
  await expect(page.getByLabel(/^Password/)).toHaveAttribute('type', 'text')
  await page.goto('/register')
  await expect(page.getByRole('button', { name: 'Create account', exact: true })).toBeEnabled()
})

test('visual previews cover both layouts and both themes', async ({ page }, testInfo) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.screenshot({
    path: `artifacts/screenshots/home-${testInfo.project.name}.png`,
    animations: 'disabled',
    fullPage: true,
  })
  await authenticate(page)
  await page.goto('/app/dashboard')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.screenshot({
    path: `artifacts/screenshots/workspace-${testInfo.project.name}.png`,
    animations: 'disabled',
    fullPage: true,
  })
  await page.getByRole('button', { name: 'Change theme' }).click()
  await page.getByRole('menuitemradio', { name: 'Dark', exact: true }).click()
  await page.screenshot({
    path: `artifacts/screenshots/workspace-dark-${testInfo.project.name}.png`,
    animations: 'disabled',
    fullPage: true,
  })
  await authenticate(page)
  await page.goto('/app/design-system')
  await page.getByRole('tab', { name: 'Foundations', exact: true }).click()
  await expect(page.getByRole('figure', { name: 'Illustrative trend' })).toBeVisible()
  await noOverflow(page)
  await page.screenshot({
    path: `artifacts/screenshots/foundations-dark-${testInfo.project.name}.png`,
    animations: 'disabled',
    fullPage: true,
  })
})
