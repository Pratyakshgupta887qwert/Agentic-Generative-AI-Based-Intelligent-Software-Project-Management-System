# Milestone 3 verification

Completed on 22 November 2026 in React with JavaScript. Authentication, payment, backend and AI integrations were not implemented.

## Implemented and changed files

- `frontend/src/pages/public/`: complete homepage, detailed Features, illustrative Pricing, About, four-field Contact, preserved account previews, draft Privacy/Terms and public documentation.
- `frontend/src/components/marketing/`: reusable section, CTA, FAQ, workflow and sample product previews.
- `frontend/src/constants/marketing.js`, `legal-policies.js`, `public-metadata.js`: shared content, draft policies and SEO metadata.
- `frontend/src/hooks/use-route-effects.js`: route titles/descriptions/Open Graph tags and accessible cross-page anchor scrolling.
- Updated App, public layout, brand, navigation, routes, default HTML description and existing foundation tests. Replaced the former combined public-page scaffolds with organized public pages.
- Added shared browser-test fixtures and `frontend/tests/public-website.spec.js`. Backend/Python application logic and configuration were preserved; no new packages were needed.
- Updated the root README and added public website architecture documentation plus this report. No commit or push was made.

## Verification results

| Check | Result |
| --- | --- |
| Frontend production build | Passed |
| Lint with warnings treated as failures | Passed |
| Prettier formatting | Passed |
| Browser suite | **64 passed**, successful exit |
| Desktop, laptop, tablet and mobile routes/layouts | Passed |
| Internal-link crawl and anchor destinations | Passed |
| Page titles, descriptions and Open Graph metadata | Passed |
| FAQ keyboard operation and local product-preview tabs | Passed |
| Four-field contact validation/local review | Passed |
| Existing themes, application navigation and shared components | Passed |
| Browser console/runtime errors | None in final tests |
| Backend/external requests from preview pages | None in final tests |
| Backend Release build | Passed, zero warnings/errors |

Chrome viewport profiles: 1600×1000, 1280×800, 820×1180 and 390×844. Existing installed Chrome was used. Screenshots were visually inspected, including the light desktop homepage, dark feature page and dark mobile contact page. Generated screenshots/reports are ignored by Git. Backend and Python tests were not repeated because their implementations and dependencies did not change.

## Windows PowerShell commands

From the repository root:

```powershell
# Fresh checkout only:
npm.cmd --prefix frontend ci
# Run the website:
npm.cmd --prefix frontend run dev
```

Verification:

```powershell
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run format:check
npm.cmd --prefix frontend run test:e2e
```

Browser tests build the site, run a temporary production preview on port 4174 and close it afterward. Optional `$env:E2E_BROWSER_CHANNEL = 'msedge'` selects installed Edge. The public website requires no backend, database, API key or new runtime environment variables.

## Limitations

Pricing, sample project values and AI outputs are illustrative. Account creation and payments remain unavailable. Contact messages are only previewed locally and are not sent or persisted. Legal policies are clearly labelled drafts, without legal review or finalized operator details.

SEO metadata updates in the client-rendered SPA. A production canonical domain and server rendering/prerendering have not been configured. Testing used Chrome with emulated dimensions; physical devices, Safari and Firefox were not tested.

## Manual checks

1. Open `http://localhost:5173`; inspect the requested hero and all landing sections, dashboard tabs and FAQ.
2. Follow How it works from another page; verify scrolling and keyboard focus. Follow feature-card anchors to `/features`.
3. Inspect illustrative pricing and follow a plan link to the disabled registration preview.
4. Submit empty/invalid contact fields, fix all four, and review the local message. Verify it says the message has not been sent.
5. Visit Privacy, Terms and Docs; check draft labels, contents links and footer navigation.
6. Switch light/dark/system themes and inspect narrow layouts, keyboard navigation and the browser console.

**Completion status: Milestones 1, 2 and 3 complete within their requested scopes.** No next milestone was started.
