import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicLayout } from '@/layouts/public-layout.jsx'
import { ApplicationLayout } from '@/layouts/application-layout.jsx'
import { PageSkeleton } from '@/components/common/states.jsx'
import { RequireAuth, GuestOnly } from '@/routes/auth-guards.jsx'
import { WorkspaceProvider } from '@/contexts/workspace-provider.jsx'
import { ProjectLayout } from '@/layouts/project-layout.jsx'

const HomePage = lazy(() => import('@/pages/public/home-page.jsx'))
const DesignSystemPage = lazy(() => import('@/pages/design-system-page.jsx'))
const NotFoundPage = lazy(() => import('@/pages/not-found-page.jsx'))
const namedPage = (loader, name) =>
  lazy(() => loader().then((module) => ({ default: module[name] })))
const applicationPages = () => import('@/pages/application-pages.jsx')
const FeaturesPage = lazy(() => import('@/pages/public/features-page.jsx'))
const PricingPage = lazy(() => import('@/pages/public/pricing-page.jsx'))
const AboutPage = lazy(() => import('@/pages/public/about-page.jsx'))
const ContactPage = lazy(() => import('@/pages/public/contact-page.jsx'))
const AuthPage = lazy(() => import('@/pages/public/auth-page.jsx'))
const PasswordResetPage = lazy(() => import('@/pages/public/password-reset-page.jsx'))
const AdminPage = lazy(() => import('@/pages/admin-page.jsx'))
const LegalPage = lazy(() => import('@/pages/public/legal-page.jsx'))
const DocumentationPage = lazy(() => import('@/pages/public/documentation-page.jsx'))
const DashboardPage = lazy(() => import('@/pages/management/dashboard-page.jsx'))
const WorkspacesPage = lazy(() => import('@/pages/management/workspaces-page.jsx'))
const WorkspaceDetailPage = lazy(() => import('@/pages/management/workspace-detail-page.jsx'))
const TeamsPage = lazy(() => import('@/pages/management/teams-page.jsx'))
const ProjectsPage = lazy(() => import('@/pages/management/projects-page.jsx'))
const ProjectDetailPage = lazy(() => import('@/pages/management/project-detail-page.jsx'))
const BacklogPage = lazy(() => import('@/pages/agile/backlog-page.jsx'))
const BoardPage = lazy(() => import('@/pages/agile/board-page.jsx'))
const SprintsPage = lazy(() => import('@/pages/agile/sprints-page.jsx'))
const PlanningPage = lazy(() => import('@/pages/agile/planning-page.jsx'))
const ReportsPage = lazy(() => import('@/pages/agile/reports-page.jsx'))
const AiWorkspacePage = lazy(() => import('@/pages/ai/ai-workspace-page.tsx'))
const KnowledgePage = lazy(() => import('@/pages/knowledge/knowledge-page.tsx'))
const AgentsPage = lazy(() => import('@/pages/agents/agents-page.tsx'))
const CreateProjectPage = namedPage(
  () => import('@/pages/management/project-detail-page.jsx'),
  'CreateProjectPage',
)
const InvitationPage = lazy(() => import('@/pages/management/invitation-page.jsx'))
const SettingsPage = namedPage(applicationPages, 'SettingsPage')
const ProfilePage = namedPage(() => import('@/pages/account-pages.jsx'), 'ProfilePage')
const SecurityPage = namedPage(() => import('@/pages/account-pages.jsx'), 'SecurityPage')
const SetupPage = import.meta.env.DEV
  ? namedPage(() => import('@/pages/setup-page.jsx'), 'SetupPage')
  : null

export function AppRoutes() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="features" element={<FeaturesPage />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route element={<GuestOnly />}>
            <Route path="login" element={<AuthPage key="login" mode="login" />} />
            <Route path="register" element={<AuthPage key="register" mode="register" />} />
          </Route>
          <Route path="forgot-password" element={<PasswordResetPage />} />
          <Route path="reset-password" element={<PasswordResetPage key="reset" reset />} />
          <Route path="privacy" element={<LegalPage policy="privacy" />} />
          <Route path="terms" element={<LegalPage policy="terms" />} />
          <Route path="docs" element={<DocumentationPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route
            path="app"
            element={
              <WorkspaceProvider>
                <ApplicationLayout />
              </WorkspaceProvider>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="workspaces" element={<WorkspacesPage />} />
            <Route path="workspaces/:workspaceId" element={<WorkspaceDetailPage />} />
            <Route path="teams" element={<TeamsPage />} />
            <Route path="ai/requirements" element={<AiWorkspacePage operation="Requirements" />} />
            <Route path="ai/story-generator" element={<AiWorkspacePage operation="Stories" />} />
            <Route path="ai/task-breakdown" element={<AiWorkspacePage operation="Tasks" />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/create" element={<CreateProjectPage />} />
            <Route path="projects/:projectId" element={<ProjectLayout />}>
              <Route index element={<ProjectDetailPage />} />
              <Route path="backlog" element={<BacklogPage />} />
              <Route path="board" element={<BoardPage />} />
              <Route path="sprints" element={<SprintsPage />} />
              <Route path="sprints/:sprintId/planning" element={<PlanningPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="knowledge" element={<KnowledgePage />} />
              {import.meta.env.VITE_ENABLE_AGENTS === 'true' && (
                <Route path="agents" element={<AgentsPage />} />
              )}
            </Route>
            <Route path="invitations/:invitationId" element={<InvitationPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="settings/security" element={<SecurityPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="design-system" element={<DesignSystemPage />} />
            <Route element={<RequireAuth roles={['Admin']} />}>
              <Route path="admin" element={<AdminPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage application />} />
          </Route>
        </Route>
        {import.meta.env.DEV && <Route path="development/status" element={<SetupPage />} />}
      </Routes>
    </Suspense>
  )
}
