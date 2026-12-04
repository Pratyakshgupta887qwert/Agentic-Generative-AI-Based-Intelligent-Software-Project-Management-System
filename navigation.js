import {
  Building2,
  FolderKanban,
  LayoutDashboard,
  Palette,
  Settings2,
  UserRound,
  UsersRound,
  Sparkles,
} from 'lucide-react'

export const publicNavigation = [
  { label: 'Features', to: '/features' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'About', to: '/about' },
]
export const footerNavigation = [
  {
    title: 'Product',
    links: [
      { label: 'Features', to: '/features' },
      { label: 'How it works', to: '/#how-it-works' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Product preview', to: '/#product-preview' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', to: '/docs' },
      { label: 'FAQ', to: '/#faq' },
      { label: 'Workspace', to: '/app/dashboard' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
    ],
  },
]
export const appNavigation = [
  { label: 'Overview', to: '/app/dashboard', icon: LayoutDashboard },
  { label: 'Workspaces', to: '/app/workspaces', icon: Building2 },
  { label: 'Teams', to: '/app/teams', icon: UsersRound },
  { label: 'Projects', to: '/app/projects', icon: FolderKanban },
]
export const resourceNavigation = [
  { label: 'AI workspace', to: '/app/ai/requirements', icon: Sparkles },
  { label: 'Design system', to: '/app/design-system', icon: Palette },
  { label: 'Settings', to: '/app/settings', icon: Settings2 },
]
export const searchableNavigation = [
  ...appNavigation,
  ...resourceNavigation,
  { label: 'Profile', to: '/app/profile', icon: UserRound },
  { label: 'Password and security', to: '/app/settings/security', icon: Settings2 },
  { label: 'User story generator', to: '/app/ai/story-generator', icon: Sparkles },
  { label: 'Task breakdown', to: '/app/ai/task-breakdown', icon: Sparkles },
]
export const routeLabels = Object.fromEntries(
  searchableNavigation.map(({ to, label }) => [to, label]),
)

export function routeLabel(pathname) {
  if (routeLabels[pathname]) return routeLabels[pathname]
  if (pathname === '/app/projects/create') return 'Create project'
  if (/^\/app\/workspaces\/[^/]+$/.test(pathname)) return 'Workspace details'
  if (/^\/app\/invitations\/[^/]+$/.test(pathname)) return 'Workspace invitation'
  if (/^\/app\/projects\/[^/]+\/sprints\/[^/]+\/planning$/.test(pathname)) return 'Sprint planning'
  const project = pathname.match(
    /^\/app\/projects\/[^/]+(?:\/(backlog|board|sprints|reports|knowledge|agents))?$/,
  )
  if (project) {
    return (
      {
        backlog: 'Product backlog',
        board: 'Kanban board',
        sprints: 'Sprints',
        reports: 'Agile reports',
        knowledge: 'Project knowledge',
        agents: 'Project agents',
      }[project[1]] || 'Project details'
    )
  }
  return null
}
