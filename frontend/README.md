# AI Product & Agile Development Manager frontend

React and JavaScript with Vite, Tailwind CSS v4 and shadcn/ui (New York style, CSS variables, Radix primitives). Use `.jsx` for components and `.js` for helpers/configuration. `jsconfig.json` provides the `@/` editor alias; shadcn/ui is configured to generate JavaScript components. Zod still validates environment variables and API responses at runtime.

Milestone 7 AI modules use `.tsx`/`.ts` and typed API contracts in `src/types/ai.ts`. `tsconfig.json` strictly checks this slice while allowing imports from the established JavaScript foundation. Declaration files describe the shared components used by AI screens. Zod validates editable drafts before confirmation; the backend independently validates them before persistence.

See [local setup](../docs/development/local-setup.md) for PowerShell commands.

- `npm.cmd run dev`: development on http://localhost:5173
- `npm.cmd run build`: Vite production build
- `npm.cmd run lint`: Oxlint, with warnings treated as failures
- `npm.cmd run typecheck`: strict TypeScript checks for the AI modules
- `npm.cmd run preview`: production preview on http://localhost:4173
- `npm.cmd run format`: format JavaScript, JSX, CSS and configuration with Prettier
- `npm.cmd run format:check`: verify formatting
- `npm.cmd run test:e2e`: build and test the production app in the existing Chrome browser

The frontend includes the public site, theme switching, feedback infrastructure, authentication, profile/security, dashboard, workspace/team/project management and the core Agile pages. Authenticated screens use real ASP.NET Core APIs and PostgreSQL. Contact input remains a local preview. A component gallery is available at `/app/design-system`.

Agile pages are under `/app/projects/:projectId`: backlog, sprints, sprint planning, board and reports. Changes use credentialed APIs with CSRF protection and explicit planning confirmations. Desktop board drag-and-drop and keyboard/touch move menus both persist server-side. The Agile module works without an AI service. The setup status page remains at `/development/status` in Vite development mode; the browser never calls FastAPI directly.

AI routes are `/app/ai/requirements`, `/app/ai/story-generator` and `/app/ai/task-breakdown`. A `projectId` query parameter selects a project. Approved requirements can be linked with `requirementsId`. Generation, regeneration, editing, selected approval and rejection use the authenticated main API. Live browser tests require `E2E_LIVE_AI=1`, configured cloud credentials and a migrated PostgreSQL database; see [Milestone 7 verification](../docs/development/milestone-7-verification.md).

Playwright tests cover desktop (1600×1000), laptop (1280×800), tablet (820×1180), and mobile (390×844). They verify direct routes, navigation, themes, focus management, form validation, select/dropdown controls, table filtering/pagination, toast feedback, console errors and absence of external requests. `E2E_BROWSER_CHANNEL=msedge` selects an existing Edge installation instead of Chrome. Generated reports/screenshots are ignored by Git.

See [frontend architecture](../docs/architecture/frontend-foundation.md) for component usage, state boundaries and route organization.

`components.json` configures shadcn aliases and Tailwind v4; Button and Card are local reusable components. To add a component later, run `npx.cmd shadcn@latest add <component>` in this directory. Review generated changes before use.
