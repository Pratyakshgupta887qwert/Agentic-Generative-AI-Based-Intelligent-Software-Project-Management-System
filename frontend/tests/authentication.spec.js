import { randomUUID } from 'node:crypto'
import { test, expect, noOverflow, apiBase } from './fixtures.js'

test('registration, profile, refresh, password change, recovery and logout work end to end', async ({
  page,
  context,
}, testInfo) => {
  test.setTimeout(120000)
  const email = `e2e-${randomUUID()}@e2e.example.invalid`
  const password = `Account-${randomUUID()}!`
  const nextPassword = `Changed-${randomUUID()}!`
  const resetPassword = `Reset-${randomUUID()}!`
  await page.goto('/app/profile')
  await expect(page).toHaveURL(/\/login$/)
  await page.goto('/register')
  await page.getByRole('button', { name: 'Create account', exact: true }).click()
  await expect(page.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'true')
  await page.getByLabel('Full name').fill('Browser Account')
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel(/^Password/).fill(password)
  await page.getByLabel(/^Confirm password/).fill(password)
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Create account', exact: true }).click()
  await expect(page).toHaveURL(/\/app\/dashboard$/)
  const authCookies = (await context.cookies()).filter((cookie) => cookie.name.startsWith('agile.'))
  expect(authCookies.every((cookie) => cookie.httpOnly)).toBe(true)
  expect(authCookies.find((cookie) => cookie.name === 'agile.refresh').expires).toBe(-1)
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((key) => /token|auth|session/i.test(key)),
    ),
  ).toEqual([])
  await page.goto('/login')
  await expect(page).toHaveURL(/\/app\/dashboard$/)
  await page.goto('/app/admin')
  await expect(page.getByRole('heading', { name: 'Access denied' })).toBeVisible()
  await page.goto('/app/profile')
  await expect(page.getByText(email, { exact: true }).first()).toBeVisible()
  await page.getByLabel('Full name').fill('Updated Browser Account')
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByRole('status')).toHaveText('Profile updated.')
  await page.screenshot({
    path: `artifacts/milestone-4/profile-${testInfo.project.name}.png`,
    fullPage: true,
  })
  await page.reload()
  await expect(page.getByLabel('Full name')).toHaveValue('Updated Browser Account')
  await context.clearCookies({ name: 'agile.access' })
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByRole('status')).toHaveText('Profile updated.')
  await page.reload()
  await expect(page.getByLabel('Full name')).toHaveValue('Updated Browser Account')
  await page.goto('/app/settings/security')
  await page.getByLabel('Current password').fill(password)
  await page.getByLabel('New password').fill(nextPassword)
  await page.getByLabel('Confirm password').fill(nextPassword)
  await page.getByRole('button', { name: 'Change password', exact: true }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel(/^Password/).fill(password)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Email or password is incorrect.')
  await page.goto('/forgot-password')
  await page.getByLabel('Email address').fill(email)
  await page.getByRole('button', { name: 'Send reset instructions' }).click()
  await expect(page.getByRole('status')).toContainText('If the address belongs')
  const preview = await page.request.get(
    `${apiBase}/api/auth/development/reset-link?email=${encodeURIComponent(email)}`,
  )
  expect(preview.status()).toBe(200)
  const resetLink = (await preview.json()).data.resetLink
  await page.goto(resetLink)
  await expect(page).toHaveURL(/\/reset-password$/)
  await page.getByLabel('New password').fill(resetPassword)
  await page.getByLabel('Confirm password').fill(resetPassword)
  await page.getByRole('button', { name: 'Reset password', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Password reset.')
  await page.goto('/login')
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel(/^Password/).fill(resetPassword)
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page).toHaveURL(/\/app\/dashboard$/)
  expect(
    (await context.cookies()).find((cookie) => cookie.name === 'agile.refresh').expires,
  ).toBeGreaterThan(Date.now() / 1000)
  await page.goto('/app/settings/security')
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.goto('/app/profile')
  await expect(page).toHaveURL(/\/login$/)
  await noOverflow(page)
})
