import { Link } from 'react-router-dom'
import {
  Building2,
  CheckCircle2,
  FolderKanban,
  ListTodo,
  AlertCircle,
  Plus,
  UsersRound,
} from 'lucide-react'
import { managementApi } from '@/services/management-api.js'
import { useWorkspace } from '@/contexts/workspace-context.js'
import { PageContainer, PageHeader, Section } from '@/components/common/page.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { ActivityList, ProjectCards, QueryState } from '@/components/management/common.jsx'
import { dateLabel, useManagementQuery } from '@/components/management/hooks.js'

export default function DashboardPage() {
  const { activeWorkspaceId, activeWorkspace, isPending } = useWorkspace()
  const query = useManagementQuery(
    ['dashboard', activeWorkspaceId],
    () => managementApi.dashboard(activeWorkspaceId),
    !isPending,
  )
  const data = query.data
  return (
    <PageContainer>
      <QueryState query={query}>
        {data && (
          <>
            <PageHeader
              eyebrow={activeWorkspace?.name || 'Your work, together'}
              title={`Welcome back, ${data.fullName.split(' ')[0]}.`}
              description={
                activeWorkspace
                  ? `Here’s what’s happening in ${activeWorkspace.name}.`
                  : 'Create a workspace to start organizing your teams and projects.'
              }
              actions={
                <>
                  <Button asChild variant="outline">
                    <Link to="/app/workspaces">
                      <Building2 />
                      Workspaces
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link to={activeWorkspaceId ? '/app/projects/create' : '/app/workspaces'}>
                      <Plus />
                      {activeWorkspaceId ? 'New project' : 'Create workspace'}
                    </Link>
                  </Button>
                </>
              }
            />
            <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[
                ['Total workspaces', data.totalWorkspaces, Building2],
                ['Total projects', data.totalProjects, FolderKanban],
                ['Active projects', data.activeProjects, FolderKanban],
                ['Completed projects', data.completedProjects, CheckCircle2],
                ['Tasks assigned to you', data.tasksAssigned, ListTodo],
                ['Overdue tasks', data.overdueTasks, AlertCircle],
              ].map(([label, value, Icon]) => (
                <Card key={label} className="p-5 shadow-none">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-muted-foreground">{label}</p>
                    <Icon className="size-4 text-primary" />
                  </div>
                  <p
                    className="mt-4 text-3xl font-semibold tracking-tight"
                    data-testid={label.toLowerCase().replaceAll(' ', '-')}
                  >
                    {value}
                  </p>
                </Card>
              ))}
            </div>
            <Section
              title="Recent projects"
              actions={
                <Button asChild variant="link">
                  <Link to="/app/projects">View all projects</Link>
                </Button>
              }
            >
              {data.recentProjects.length ? (
                <ProjectCards projects={data.recentProjects} />
              ) : (
                <Card className="p-8 text-center">
                  <FolderKanban className="mx-auto size-7 text-muted-foreground" />
                  <p className="mt-4 font-medium">No projects yet</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Projects you create will appear here.
                  </p>
                </Card>
              )}
            </Section>
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <Card className="p-6">
                <h2 className="font-semibold">Recent activity</h2>
                <ActivityList items={data.recentActivity} />
              </Card>
              <Card className="p-6">
                <h2 className="font-semibold">Upcoming deadlines</h2>
                <p className="mt-1 text-xs text-muted-foreground">Next 30 days</p>
                {data.upcomingDeadlines.length ? (
                  <ul className="mt-4 divide-y">
                    {data.upcomingDeadlines.map((deadline) => (
                      <li
                        key={`${deadline.kind}-${deadline.id}`}
                        className="flex items-center justify-between gap-3 py-4"
                      >
                        <Link
                          to={`/app/projects/${deadline.projectId}`}
                          className="min-w-0 truncate text-sm font-medium hover:text-primary"
                        >
                          {deadline.title}
                          <span className="mt-1 block text-xs font-normal text-muted-foreground">
                            {deadline.kind}
                          </span>
                        </Link>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {dateLabel(deadline.dueAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No upcoming deadlines.
                  </p>
                )}
              </Card>
            </div>
            <Section title="Assigned to you" className="mt-8">
              {data.assignedTasks.length ? (
                <ul className="divide-y rounded-xl border bg-card px-5">
                  {data.assignedTasks.map((task) => (
                    <li key={task.id} className="flex flex-wrap justify-between gap-3 py-4">
                      <Link
                        to={`/app/projects/${task.projectId}`}
                        className="text-sm font-medium hover:text-primary"
                      >
                        {task.title}
                        <span className="mt-1 block text-xs font-normal text-muted-foreground">
                          {task.projectName}
                        </span>
                      </Link>
                      <span className="text-xs text-muted-foreground">{dateLabel(task.dueAt)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Card className="p-6 text-sm text-muted-foreground">
                  No open tasks are assigned to you.
                </Card>
              )}
            </Section>
            <Section title="Quick actions" className="mt-8">
              <div className="flex flex-wrap gap-3">
                <Button asChild variant="outline">
                  <Link to="/app/workspaces">
                    <Building2 />
                    Manage workspaces
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/app/teams">
                    <UsersRound />
                    Manage teams
                  </Link>
                </Button>
                {activeWorkspaceId && (
                  <Button asChild variant="outline">
                    <Link to="/app/projects/create">
                      <Plus />
                      Create project
                    </Link>
                  </Button>
                )}
              </div>
            </Section>
          </>
        )}
      </QueryState>
    </PageContainer>
  )
}
