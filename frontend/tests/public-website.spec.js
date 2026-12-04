import { test, expect, noOverflow } from './fixtures.js'

test('homepage contains the requested product story and an accessible FAQ', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Plan Smarter. Build Faster. Deliver Better.',
  )
  await expect(
    page.getByText(
      'An AI-powered Agile project management platform that transforms product ideas into structured requirements, actionable backlogs and smarter sprint plans.',
      { exact: true },
    ),
  ).toBeVisible()
  await expect(page.locator('#the-problem').getByRole('heading', { level: 3 })).toHaveCount(6)
  await expect(page.locator('#features').getByRole('heading', { level: 3 })).toHaveCount(9)
  await expect(page.locator('#how-it-works > ol > li')).toHaveCount(4)
  await expect(page.locator('#benefits').getByRole('heading', { level: 3 })).toHaveCount(4)
  const summary = page
    .locator('summary')
    .filter({ hasText: 'Does AI make changes to my project automatically?' })
  await summary.focus()
  await summary.press('Enter')
  await expect(
    page.getByText(/Important AI recommendations are designed to remain suggestions/),
  ).toBeVisible()
  await summary.press('Enter')
  await expect(
    page.getByText(/Important AI recommendations are designed to remain suggestions/),
  ).not.toBeVisible()
  await page.getByRole('link', { name: 'Start Building', exact: true }).click()
  await expect(page).toHaveURL(/\/register$/)
  await expect(page.getByRole('button', { name: 'Create account', exact: true })).toBeEnabled()
})

test('cross-page workflow and feature anchors scroll and receive focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/features')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  if (await page.getByRole('button', { name: 'Open navigation menu' }).isVisible()) {
    await page.getByRole('button', { name: 'Open navigation menu' }).click()
    await page
      .getByRole('navigation', { name: 'Mobile navigation' })
      .getByRole('link', { name: 'How it works', exact: true })
      .click()
  } else {
    await page
      .getByRole('navigation', { name: 'Main navigation', exact: true })
      .getByRole('link', { name: 'How it works', exact: true })
      .click()
  }
  await expect(page).toHaveURL(/\/#how-it-works$/)
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('how-it-works')
  await expect
    .poll(() =>
      page.locator('#how-it-works').evaluate((element) => element.getBoundingClientRect().top),
    )
    .toBeGreaterThanOrEqual(70)
  await page.getByRole('link', { name: /User Story Generation/ }).click()
  await expect(page).toHaveURL(/\/features#requirements$/)
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('requirements')
  await noOverflow(page)
})

test('dashboard and product-tour previews switch locally', async ({ page }) => {
  await page.goto('/')
  const dashboard = page.getByRole('figure', { name: 'Illustrative project dashboard' })
  await dashboard.getByRole('tab', { name: 'Backlog', exact: true }).click()
  await expect(dashboard.getByRole('table', { name: 'Sample backlog' })).toBeVisible()
  await dashboard.getByRole('tab', { name: 'Board', exact: true }).click()
  await expect(dashboard.getByText('A shared view of delivery')).toBeVisible()
  await page.locator('#product-preview').getByRole('tab', { name: 'Delivery', exact: true }).click()
  await expect(
    page.locator('#product-preview').getByRole('figure', { name: 'Illustrative Kanban board' }),
  ).toBeVisible()
  await page
    .locator('#product-preview')
    .getByRole('tab', { name: 'Knowledge', exact: true })
    .click()
  await expect(
    page.locator('#product-preview').getByText(/Example source: product-brief.md/),
  ).toBeVisible()
  await noOverflow(page)
  await page.goto('/features')
  await expect(page.locator('main section[aria-labelledby]')).toHaveCount(8)
  await expect(page.locator('main figure')).toHaveCount(8)
  await expect(page.locator('main figure').first()).toContainText('Illustrative interface')
})

test('pricing is illustrative and plan links open account registration', async ({ page }) => {
  await page.goto('/pricing')
  await expect(page.getByText('Example pricing · USD · Not available for purchase')).toBeVisible()
  for (const name of ['Free', 'Pro', 'Team'])
    await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible()
  await expect(
    page.getByRole('table', { name: 'Illustrative plan comparison' }).getByRole('row'),
  ).toHaveCount(9)
  await page.getByRole('link', { name: 'Explore Pro', exact: true }).click()
  await expect(page).toHaveURL(/\/register\?plan=pro$/)
  await expect(page.getByText('pro plan · Illustrative pricing', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Create account', exact: true })).toBeEnabled()
})

test('contact validates all four fields and only previews local input', async ({ page }) => {
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Preview message' }).click()
  for (const name of ['Name', 'Email', 'Subject', 'Message'])
    await expect(page.getByRole('textbox', { name, exact: true })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Preview User')
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('invalid-address')
  await page.getByRole('textbox', { name: 'Subject', exact: true }).fill('Team planning question')
  await page
    .getByRole('textbox', { name: 'Message', exact: true })
    .fill('Please explain the planned team workspace experience.')
  await page.getByRole('button', { name: 'Preview message' }).click()
  await expect(page.getByText('Please enter a valid email address.')).toBeVisible()
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('preview@example.com')
  await page.getByRole('button', { name: 'Preview message' }).click()
  const dialog = page.getByRole('dialog', { name: 'Your message preview' })
  await expect(dialog).toContainText('Team planning question')
  await expect(dialog).toContainText('This message has not been sent.')
  await dialog.getByRole('button', { name: 'Back to editing' }).click()
  await expect(page.getByRole('textbox', { name: 'Subject', exact: true })).toHaveValue(
    'Team planning question',
  )
  await page.reload()
  await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toHaveValue('')
})

test('page metadata and internal public links are complete', async ({ page, baseURL }) => {
  const destinations = new Set()
  for (const path of [
    '/',
    '/features',
    '/pricing',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/docs',
    '/login',
    '/register',
  ]) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page).toHaveTitle(/AI Product & Agile Development Manager/)
    const description = page.locator('head meta[name="description"]')
    await expect(description).toHaveCount(1)
    expect((await description.getAttribute('content')).length).toBeGreaterThan(40)
    await expect(page.locator('head meta[property="og:title"]')).toHaveAttribute(
      'content',
      await page.title(),
    )
    const links = await page
      .locator('a[href]')
      .evaluateAll((anchors) => anchors.map((anchor) => anchor.href))
    for (const link of links) {
      const url = new URL(link)
      if (url.origin === new URL(baseURL).origin && url.hash !== '#main-content')
        destinations.add(url.pathname + url.search + url.hash)
    }
    for (const image of await page.locator('img').all()) await expect(image).toHaveAttribute('alt')
    await noOverflow(page)
  }
  for (const destination of destinations) {
    await page.goto(destination)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).not.toContainText(
      'This page took a different path.',
    )
    const hash = new URL(page.url()).hash
    if (hash)
      await expect
        .poll(() =>
          page.evaluate(
            (id) => Boolean(document.getElementById(id)),
            decodeURIComponent(hash.slice(1)),
          ),
        )
        .toBe(true)
  }
})

test('legal drafts and public-page visuals fit both themes', async ({ page }, testInfo) => {
  await page.goto('/privacy')
  await expect(page.getByText('Draft policy · Not legally reviewed')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Privacy Policy contents' })).toBeVisible()
  await page.getByRole('button', { name: 'Change theme' }).click()
  await page.getByRole('menuitemradio', { name: 'Dark', exact: true }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page
    .getByRole('navigation', { name: 'Privacy Policy contents' })
    .getByRole('link', { name: /AI and service providers/ })
    .click()
  await expect(page).toHaveURL(/\/privacy#ai-processing$/)
  await page.goto('/terms')
  await expect(page.getByText('Draft policy · Not legally reviewed')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Terms of Service')
  await noOverflow(page)
  for (const [path, name] of [
    ['/', 'home'],
    ['/features', 'features'],
    ['/pricing', 'pricing'],
    ['/contact', 'contact'],
    ['/privacy', 'privacy'],
  ]) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await noOverflow(page)
    await page.screenshot({
      path: `artifacts/milestone-3/${name}-dark-${testInfo.project.name}.png`,
      fullPage: true,
      animations: 'disabled',
    })
  }
})
