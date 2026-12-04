# Frontend foundation — Milestone 2

The frontend remains React with JavaScript, following the user's updated preference. Components use `.jsx`; configuration, hooks and helpers use `.js`. It is a client-side Vite application.

This document records the Milestone 2 foundation. Authentication and management previews were replaced in Milestones 4–6 by real APIs; see [authentication](authentication.md), [workspace management](workspaces-and-projects.md) and [Agile management](agile-management.md) for current behavior.

## Structure

```text
src/
  assets/                  Local brand SVG; no remote image/font dependencies
  components/
    ui/                    Styled, accessible primitives
    common/                Reusable page, form, state and interaction patterns
    layout/                Brand, sidebar and local page search
    charts/                Reusable Recharts trend chart
  layouts/                 PublicLayout and ApplicationLayout
  pages/                   Public pages, app placeholders and design gallery
  routes/                  Nested route configuration and lazy page loading
  hooks/                   Theme, media-query and local-storage hooks
  services/                Reserved boundary for future backend clients
  lib/                     Utilities and preserved health diagnostics
  types/                   Runtime-contract guidance for the JavaScript codebase
  constants/               Navigation and real component inventory
  contexts/                Theme context and provider
  App.jsx                  Route effects and render-error boundary
```

Pages are lazy loaded. Layouts use React Router outlets. `/app` redirects to `/app/dashboard`; no authentication guard is installed during this milestone. Unknown public/application routes render the correct layout with a useful 404.

## Routes

| Public | Application |
| --- | --- |
| `/` | `/app` → `/app/dashboard` |
| `/features` | `/app/dashboard` |
| `/pricing` | `/app/workspaces` |
| `/about` | `/app/projects` |
| `/contact` | `/app/settings` |
| `/login` | `/app/profile` |
| `/register` | `/app/design-system` (component gallery) |

The existing Milestone 1 diagnostics are retained at `/development/status`, available only through Vite dev mode. Production omits that route and its health-page bundle. All new Milestone 2 pages use no backend APIs or external requests.

## Visual system

Neutral canvas/surface colors, violet accent, readable system typography, consistent 4/8/12/16/24/32 spacing, subtle borders, small shadows and restrained transitions. Light is the default; dark and system themes use the same semantic CSS tokens. Semantic tokens include background, foreground, card, primary, secondary, muted, border, success and warning. Theme switching also updates native browser color scheme.

CSS tokens live in `src/index.css`; Tailwind v4 maps them into utilities. Controls keep visible focus rings. Motion respects `prefers-reduced-motion`. No external font request is needed. Brand SVGs are repository-owned assets.

## Component usage

Use direct imports from the component's file; avoid a broad barrel export that pulls every dependency into all routes.

| Component | Key props/contract |
| --- | --- |
| `Button` | `variant`, `size`, `loading`, `disabled`, native button props; `asChild` styles a single link/element |
| `Input`, `Textarea`, `Label` | Native DOM props, refs and accessibility attributes |
| `Select` | Radix root/trigger/value/content/item composition; controlled value supported |
| `DropdownMenu` | Radix root/trigger/content/items/separators; radio items support theme selection |
| `Dialog`, `Modal` | Focus-trapped Radix dialog; title/description, optional trigger, controlled open state, footer |
| `ConfirmationDialog` | Explicit confirm/cancel, synchronous `onConfirm`, optional controlled open state |
| `Tooltip` | `content`, single interactive child and placement; never the sole source of essential information |
| `Badge`, `Avatar`, `Card` | Semantic status variants, initials/image fallback, flexible card sections |
| `Table`, `DataTable` | Native table parts; generic columns, row key, local filter, pagination and empty state |
| `Tabs`, `Breadcrumbs`, `Pagination` | Semantic navigation, keyboard-operable tabs and bounded page controls |
| `SearchBar` | Controlled text/value handler, accessible label and clear action |
| `Toaster` | Global Sonner infrastructure; call `toast.success`, `toast.info` or `toast.error` |
| `Skeleton`, `PageSkeleton` | Loading shapes and an accessible loading announcement |
| `EmptyState`, `ErrorState` | Explanation, optional action/retry; errors announce themselves |
| `Progress` | Clamped 0–100 value and accessible progressbar attributes |
| `PageHeader`, `PageContainer`, `Section` | Consistent page/section sizing, hierarchy and optional actions |
| `FormField` | Visible label, hint/error IDs, native focusable child, optional trailing adornment |
| `TrendChart` | Data, x/value keys, accessible label; semantic theme colors |

Radix primitives handle dialogs, alert dialogs, dropdowns, selection, tabs, tooltips, avatar fallback and progress. Local styling follows the existing shadcn/ui setup, configured for JavaScript. Native inputs/tables retain native semantics. React Hook Form and Zod validate only local preview forms.

## State and behavior

- Theme: `agile.theme` in local storage, validated to light/dark/system. A small inline initializer prevents a theme flash. Failed storage access falls back safely.
- Sidebar collapse: a boolean in `agile.sidebar-collapsed`, persisted on the current device.
- Mobile menus: temporary local state, closed on navigation; the workspace drawer also closes when crossing the responsive breakpoint.
- Search: filters configured page links, not projects or server data. `Ctrl+K` opens the dialog.
- Forms, table search, pagination, example selection, progress and confirmation feedback: temporary component state.
- Toasts: one shared root, using the current theme.

Login/register actions remain disabled. Projects/workspaces are clearly empty future-feature placeholders. The contact form validates and previews a message locally without sending it. Gallery charts and visual boards are labeled illustrative; no project analytics or AI output is fabricated.

## Responsive and testing strategy

The sidebar becomes a focus-trapped drawer below 768px. Public navigation uses a mobile dialog below the desktop breakpoint. Main content has a minimum width of zero, page containers use fluid padding, grids collapse naturally, and table overflow is contained within the table wrapper.

Playwright exercises the production build in installed Chrome (or Edge via `E2E_BROWSER_CHANNEL`), at desktop, laptop, tablet and mobile widths. Tests check routing, interaction, focus, validation, themes, overflow, console errors and absence of backend/external requests. Screenshots support visual inspection. No additional browser or model download is needed.
