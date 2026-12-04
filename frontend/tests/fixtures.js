import { test as base, expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'

export const apiBase = process.env.E2E_API_BASE_URL || 'http://localhost:5081'
export async function authenticate(page) {
  const email = `e2e-${randomUUID()}@e2e.example.invalid`
  const password = `E2e-${randomUUID()}!`
  const csrf = await page.request.get(`${apiBase}/api/auth/csrf`)
  const token = (await csrf.json()).data.token
  const response = await page.request.post(`${apiBase}/api/auth/register`, {
    headers: { 'X-CSRF-TOKEN': token },
    data: {
      fullName: 'Browser Test User',
      email,
      password,
      confirmPassword: password,
      acceptTerms: true,
    },
  })
  expect(response.status(), await response.text()).toBe(201)
  return { email, password }
}

export const test = base.extend({
  allowProviderFailures: [false, { option: true }],
  page: async ({ page, baseURL, allowProviderFailures }, runWithPage) => {
    const errors = []
    const externalRequests = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (
        message.type() === 'error' &&
        !(
          message.location().url.startsWith(apiBase) &&
          (allowProviderFailures
            ? /status of (400|401|403|404|409|429|502|503|504)/
            : /status of (400|401|403|404|409|429)/
          ).test(message.text())
        )
      )
        errors.push(message.text())
    })
    page.on('request', (request) => {
      if (
        request.url().startsWith('http') &&
        new URL(request.url()).origin !== new URL(baseURL).origin &&
        new URL(request.url()).origin !== apiBase
      )
        externalRequests.push(request.url())
    })
    await runWithPage(page)
    expect(errors, 'No browser console or runtime errors').toEqual([])
    expect(externalRequests, 'Pages call only the frontend and the real test API').toEqual([])
  },
})
export { expect }
export async function noOverflow(page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true)
}
