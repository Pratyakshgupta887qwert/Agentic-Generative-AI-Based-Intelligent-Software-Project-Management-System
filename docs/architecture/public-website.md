# Public website — Milestone 3

The website uses React with JavaScript. Public pages are organized under `frontend/src/pages/public/`; shared landing sections, FAQ, workflow, CTA and illustrative product views are in `frontend/src/components/marketing/`. Existing design-system primitives are reused. No new dependencies were added.

Public routes: `/`, `/features`, `/pricing`, `/about`, `/contact`, `/privacy`, `/terms`, `/docs`, `/login` and `/register`. Navigation and footer links come from `constants/navigation.js`. The application preview and development-only health diagnostics remain available at their existing routes.

`constants/marketing.js` supplies shared feature/workflow content, `legal-policies.js` contains clearly labelled policy drafts, and `public-metadata.js` defines page titles and descriptions. `hooks/use-route-effects.js` updates metadata and Open Graph tags and scrolls/focuses anchor destinations after lazy content loads.

The homepage contains the requested hero, dashboard preview, problem and solution sections, nine-feature overview, four-step workflow, product tour, benefits, FAQ and CTA. Features has eight detailed sections with sample UI. Pricing shows illustrative Free/Pro/Team prices and comparisons. About explains the product vision without invented company history. Privacy/Terms are unreviewed drafts; Docs is a public product guide.

Contact validates name, email, subject and message using React Hook Form and Zod, then displays a local review dialog. It sends and persists nothing. Account creation, payment, project and AI operations are not connected. Pricing links preserve an illustrative plan choice in the existing registration preview.

Appearance remains shared across both layouts, with light/dark/system support. UI samples use cards, tables, badges, avatars, progress and keyboard-operable tabs. Charts and project values are clearly illustrative. Native details/summary elements make FAQs keyboard-operable.

SEO metadata is client-rendered. A production domain, canonical URLs and server rendering/prerendering are future deployment decisions. See [verification](../development/milestone-3-verification.md) for results and manual checks.
