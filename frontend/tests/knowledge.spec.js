import { test, expect as sharedExpect, authenticate, noOverflow, apiBase } from './fixtures.js'
const expect = sharedExpect.configure({ timeout: 25000 })
test.use({ actionTimeout: 30000 })
async function write(page, path, data) {
  const csrf = await page.request.get(`${apiBase}/api/auth/csrf`)
  const response = await page.request.post(`${apiBase}${path}`, {
    headers: { 'X-CSRF-TOKEN': (await csrf.json()).data.token },
    data,
  })
  expect(response.status(), await response.text()).toBe(201)
  return (await response.json()).data
}
async function createProject(page) {
  const workspace = await write(page, '/api/workspaces', { name: `E2E Knowledge ${Date.now()}` })
  return write(page, '/api/projects', {
    workspaceId: workspace.id,
    name: 'E2E Knowledge Atlas',
    status: 'Active',
    methodology: 'Scrum',
  })
}
const documentText =
  '# Project Atlas\n\n## Delivery plan\nThe beta release is scheduled for 15 March 2027. The approved project budget is USD 120000.\n\n## Security\nAll production traffic must use TLS 1.3. Customer data is encrypted at rest with AES-256.\n'

test('live project documents become searchable and answers have verified citations', async ({
  page,
  browser,
}) => {
  test.skip(
    process.env.E2E_LIVE_RAG !== '1',
    'Requires actual embedding and LLM API credentials plus pgvector.',
  )
  test.setTimeout(480000)
  await authenticate(page)
  const project = await createProject(page)
  const other = await createProject(page)
  const root = `/api/projects/${project.id}/knowledge`
  await page.goto(`/app/projects/${project.id}/knowledge`)
  await expect(page.getByRole('heading', { name: 'Project knowledge', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Upload document', exact: true }).click()
  const upload = page.getByRole('dialog', { name: 'Upload project document', exact: true })
  await upload.getByLabel('Document file').setInputFiles({
    name: 'atlas-plan.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from(documentText),
  })
  await upload.getByRole('button', { name: 'Upload and process', exact: true }).click()
  await expect(upload).not.toBeVisible()
  const documents = page.getByRole('complementary', { name: 'Project documents' })
  await expect(documents.getByText('Ready', { exact: true })).toBeVisible({ timeout: 210000 })
  const documentList = (await (await page.request.get(`${apiBase}${root}/documents`)).json()).data
  expect(documentList).toHaveLength(1)
  expect(documentList[0].chunkCount).toBeGreaterThan(0)
  expect(documentList[0].storagePath).toBeUndefined()
  await page
    .getByLabel('Ask about this project', { exact: true })
    .fill('When is the beta release scheduled?')
  await page.getByRole('button', { name: 'Ask question', exact: true }).click()
  const conversation = page.getByRole('region', { name: 'Knowledge conversation' })
  const releaseAnswer = conversation.getByRole('paragraph').filter({ hasText: /15 March 2027/ })
  await expect(releaseAnswer).toBeVisible({ timeout: 210000 })
  const sources = conversation.getByLabel('Supporting sources')
  await expect(sources.getByText(/atlas-plan.md.*Delivery plan/)).toBeVisible()
  await sources.locator('summary').first().click()
  await expect(sources.locator('blockquote').first()).toContainText('15 March 2027')
  const conversations = (await (await page.request.get(`${apiBase}${root}/conversations`)).json())
    .data
  const saved = (
    await (await page.request.get(`${apiBase}${root}/conversations/${conversations[0].id}`)).json()
  ).data
  expect(saved.messages[1].hasEnoughContext).toBe(true)
  expect(
    saved.messages[1].citations.every(
      (citation) =>
        citation.documentId === documentList[0].id && documentText.includes(citation.excerpt),
    ),
  ).toBe(true)
  await page.reload()
  await page
    .getByRole('combobox', { name: 'Conversation history', exact: true })
    .selectOption(conversations[0].id)
  await expect(releaseAnswer).toBeVisible()
  await noOverflow(page)
  await page.screenshot({
    path: `artifacts/milestone-8/cited-answer-${test.info().project.name}.png`,
    fullPage: true,
  })

  // A real document in another authorized project must not enter this project's retrieval scope.
  const csrf = await page.request.get(`${apiBase}/api/auth/csrf`)
  const otherUpload = await page.request.post(
    `${apiBase}/api/projects/${other.id}/knowledge/documents`,
    {
      headers: { 'X-CSRF-TOKEN': (await csrf.json()).data.token },
      multipart: {
        file: {
          name: 'private-project-code.txt',
          mimeType: 'text/plain',
          buffer: Buffer.from(
            'The private authorization code for the second project is ORCHID-9274.',
          ),
        },
      },
    },
  )
  expect(otherUpload.status(), await otherUpload.text()).toBe(201)
  await expect
    .poll(
      async () =>
        (
          await (
            await page.request.get(`${apiBase}/api/projects/${other.id}/knowledge/documents`)
          ).json()
        ).data[0].processingStatus,
      { timeout: 210000 },
    )
    .toBe('Ready')
  await page
    .getByLabel('Ask about this project', { exact: true })
    .fill('What is the private authorization code for the second project?')
  await page.getByRole('button', { name: 'Ask question', exact: true }).click()
  await expect(
    conversation.getByText(
      'The uploaded project documents do not provide enough information to answer this question.',
      { exact: true },
    ),
  ).toBeVisible({ timeout: 210000 })
  await expect(conversation).not.toContainText('ORCHID-9274')

  const outsiderContext = await browser.newContext()
  const outsider = await outsiderContext.newPage()
  await authenticate(outsider)
  const denied = await outsider.request.get(
    `${apiBase}${root}/documents/${documentList[0].id}/download`,
  )
  expect(denied.status()).toBe(404)
  expect(await denied.text()).not.toContain('15 March 2027')
  await outsiderContext.close()

  const download = page.waitForEvent('download')
  await documents.getByRole('button', { name: 'Download', exact: true }).click()
  expect((await download).suggestedFilename()).toBe('atlas-plan.md')
  await documents.getByRole('button', { name: 'Reprocess', exact: true }).click()
  await expect(documents.getByText('Ready', { exact: true })).toBeVisible({ timeout: 210000 })
  await page.getByRole('button', { name: 'Clear conversation', exact: true }).click()
  await page
    .getByRole('dialog', { name: 'Clear conversation', exact: true })
    .getByRole('button', { name: 'Confirm clear conversation', exact: true })
    .click()
  await expect(
    page.getByRole('combobox', { name: 'Conversation history', exact: true }),
  ).toHaveValue('')
  await documents.getByRole('button', { name: 'Delete', exact: true }).click()
  const deletion = page.getByRole('dialog', { name: 'Delete project document', exact: true })
  await deletion.getByRole('textbox', { name: 'Document name', exact: true }).fill('atlas-plan.md')
  await deletion.getByRole('button', { name: 'Confirm document deletion', exact: true }).click()
  await expect(documents.getByText('No documents yet.', { exact: false })).toBeVisible()
})
