import { execFileSync } from 'node:child_process'
const env = {
  ...process.env,
  VITE_API_BASE_URL: 'http://localhost:5081',
  E2E_API_BASE_URL: 'http://localhost:5081',
  E2E_WITH_AI:
    process.argv.length === 2 ||
    process.argv
      .slice(2)
      .some((arg) => arg.includes('ai-workspace.spec') || arg.includes('knowledge.spec'))
      ? '1'
      : '0',
}
execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], {
  stdio: 'inherit',
  env,
})
execFileSync(
  process.execPath,
  ['node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(2)],
  { stdio: 'inherit', env },
)
