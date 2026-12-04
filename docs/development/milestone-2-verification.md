# Milestone 2 — frontend foundation and design system

Completed and verified on 22 November 2026. The frontend uses React with JavaScript, as requested. Work stayed within frontend architecture, shared components, layouts and local preview interactions.

## Implemented

- Neutral light theme by default, optional dark/system appearance, semantic color tokens, system typography, consistent spacing and reduced-motion support.
- Public layout with sticky navigation, footer and accessible mobile navigation dialog.
- Application layout with persistent collapsible sidebar, mobile navigation drawer, breadcrumbs, local page search, notifications area and profile dropdown.
- All seven public routes and six requested application routes. `/app` redirects to the overview. Public/application 404 pages keep their respective layouts.
- Component gallery at `/app/design-system`, covering buttons, fields, selects, dropdowns, modals, dialogs, confirmations, tooltips, badges, avatars, cards, tables, tabs, breadcrumbs, pagination, search, toasts, skeletons, empty/error states and progress. A reusable chart is included as an explicitly illustrative sample.
- Shared page headers/containers/sections, React Hook Form + Zod validation, focus management and local feedback.
- Preserved Milestone 1 health diagnostics at `/development/status` in Vite development mode only.

## Files and folders

Created or expanded:

- `frontend/src/assets/`: local brand SVG.
- `frontend/src/components/ui/`: styled Radix/native primitives and Sonner toaster.
- `frontend/src/components/common/`: shared pages, forms, modals, confirmation, search, tables, theme controls, error boundary and state patterns.
- `frontend/src/components/layout/`: brand, sidebar and page-search dialog.
- `frontend/src/components/charts/`: theme-aware reusable trend chart.
- `frontend/src/layouts/`: public and application layouts.
- `frontend/src/pages/`: public site, preview account pages, application placeholders, settings, profile, design gallery and 404.
- `frontend/src/routes/`, `hooks/`, `contexts/`, `constants/`: routing, reusable hooks, theme state and navigation metadata.
- `frontend/src/types/README.md`, `services/README.md`: JavaScript runtime contracts and future API boundary.
- `frontend/tests/foundation.spec.js`, `playwright.config.js`: browser verification.
- `frontend/.prettierrc.json`, `.prettierignore`: formatting conventions.

Modified: `frontend/src/App.jsx`, `main.jsx`, `index.css`, existing UI/diagnostic files, `index.html`, favicon, `package.json`, lock file, frontend `.gitignore` and README. Updated the root README, setup/environment docs, `scripts/Verify.ps1` and added `docs/architecture/frontend-foundation.md` plus this report. Backend and Python application logic are unchanged.

## Verification results

| Check | Result |
| --- | --- |
| Frontend production build | Passed |
| Frontend lint, including warnings as errors | Passed |
| Prettier formatting check | Passed |
| Playwright browser tests | **36 passed**, final command exited successfully |
| Direct routing and layout checks | Passed on all four viewport profiles |
| Theme persistence and dynamic system theme | Passed |
| Reduced-motion behavior | Passed |
| Sidebar collapse persistence, mobile drawer and focus restoration | Passed |
| Page search, dropdowns, notifications and profile navigation | Passed |
| Modal focus trap, Escape handling and explicit confirmation | Passed |
| Form validation, toast feedback and error recovery | Passed |
| Table filter, empty results and pagination | Passed |
| Horizontal page overflow | None detected across tested routes/viewports |
| Browser runtime/console errors | None in final tests |
| Backend/external requests from Milestone 2 pages | None in final tests |
| Development Vite page and key JSX modules | HTTP 200 |
| Backend Release build | Passed, zero warnings/errors |
| Existing backend integration tests | 8 passed |
| Updated PowerShell verification script | Syntax check passed |
| Git whitespace check and local artifact/secret exclusions | Passed |

Viewport profiles: desktop 1600×1000, laptop 1280×800, tablet 820×1180, mobile 390×844. Tests use the existing Chrome installation; no new browser or local AI model was downloaded. The final browser run used normal process permissions because the sandbox prevented clean test-process teardown on Windows.

Generated 16 screenshots covering the home page, application overview, dark overview and dark foundations at all four sizes. Desktop light/dark and mobile screenshots were visually inspected. Screenshots disable animations to capture settled states. They are in ignored `frontend/artifacts/screenshots/`; the HTML test report is in ignored `frontend/playwright-report/`.

Light-theme sample text contrast checks: muted 4.82:1, success 5.46:1 and warning 5.34:1 against their representative surfaces. Keyboard and semantic interaction tests supplement these checks; this is not a formal WCAG certification.

## Run and verify on Windows PowerShell

From the repository root:

```powershell
# On a fresh checkout:
npm.cmd --prefix frontend ci
# Start the frontend:
npm.cmd --prefix frontend run dev
```

In another terminal:

```powershell
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run format:check
npm.cmd --prefix frontend run test:e2e
```

The browser tests build the app, start a temporary production preview on port 4174 and close it when finished. Use installed Edge instead of Chrome by setting `$env:E2E_BROWSER_CHANNEL = 'msedge'` before the test command. No backend processes are needed for these tests.

For the complete monorepo verification workflow:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Verify.ps1
```

The full workflow's individual frontend/backend checks were run during this milestone; the combined script was syntax-checked. See [local setup](local-setup.md) for backend/AI-service prerequisites and startup commands.

## Environment and limitations

No new runtime environment variables are required. Theme/sidebar preferences are stored on the current device. Form contents and passwords are not persisted.

`/app` is an interface preview without an authentication guard. Account actions and project/workspace creation remain unavailable. Pricing concepts, visual boards and chart data are clearly illustrative. The contact form previews input without sending it. No authentication, backend API integration, Agile business workflow or AI operation was implemented.

Browser verification used installed Chrome at desktop and emulated tablet/mobile dimensions. Safari, Firefox and physical-device testing were not performed. Python tests were not repeated because Python code and dependencies were unchanged.

## Manual verification

1. Open `http://localhost:5173`, follow public navigation and test the mobile menu at a narrow width.
2. Open `http://localhost:5173/app`; collapse/expand the sidebar and reload to confirm persistence. At mobile width, open the drawer and close it using Escape, the close button or navigation.
3. Visit `/app/settings`, choose light/dark/system, reload and confirm the preference. Check both public and app pages.
4. Use `Ctrl+K` or Search pages to navigate. Open Notifications and the profile dropdown.
5. Visit `/app/design-system`: open/cancel/confirm dialogs, use selects/dropdowns, switch tabs, filter the inventory and paginate.
6. In Forms & feedback, submit invalid input, fix it, validate the preview, test toasts and recover the sample error state.
7. Visit `/contact` and preview a message. Confirm it is not sent. Verify login/register action buttons are unavailable.
8. Check keyboard focus, reduced motion, tablet/mobile layout and the browser console. The automated suite covers these interactions and detects API/external requests.

**Completion status: Milestone 2 complete.** No next milestone was started.
