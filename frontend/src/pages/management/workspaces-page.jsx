import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, Plus, UsersRound, FolderKanban, ArrowUpRight } from 'lucide-react'
import { useWorkspace } from '@/contexts/workspace-context.js'
import { managementApi } from '@/services/management-api.js'
import { PageContainer, PageHeader, Section } from '@/components/common/page.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { EmptyState } from '@/components/common/states.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Card } from '@/components/ui/card.jsx'
import { ResourceForm, QueryState } from '@/components/management/common.jsx'
import {
  useManagementQuery,
  useRefreshManagement,
  dateLabel,
} from '@/components/management/hooks.js'

export default function WorkspacesPage() {
  const { activeWorkspaceId, setActiveWorkspaceId } = useWorkspace()
  const [creating, setCreating] = useState(false)
  const refresh = useRefreshManagement()
  const query = useManagementQuery(['workspace-list'], managementApi.workspaces)
  const invitations = useManagementQuery(
    ['received-invitations'],
    managementApi.receivedInvitations,
  )
  return (
    <PageContainer>
      <PageHeader
        title="Workspaces"
        description="Shared spaces for your teams, projects and plans."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus />
            Create workspace
          </Button>
        }
      />
      <QueryState query={query}>
        {query.data?.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {query.data.map((workspace) => (
              <Card key={workspace.id} className="min-w-0 p-6 shadow-none">
                <div className="mb-5 flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-secondary">
                    <Building2 className="size-5 text-primary" />
                  </span>
                  <Badge variant="outline">{workspace.role}</Badge>
                </div>
                <Link
                  to={`/app/workspaces/${workspace.id}`}
                  className="block truncate text-lg font-semibold hover:text-primary"
                >
                  {workspace.name}
                </Link>
                <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
                  {workspace.description || 'A shared space for your next great project.'}
                </p>
                <div className="mt-5 flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <UsersRound className="size-3.5" />
                    {workspace.memberCount} members
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FolderKanban className="size-3.5" />
                    {workspace.projectCount} projects
                  </span>
                </div>
                <div className="mt-5 flex items-center justify-between gap-2 border-t pt-4">
                  <Button
                    variant={activeWorkspaceId === workspace.id ? 'secondary' : 'outline'}
                    size="sm"
                    onClick={() => setActiveWorkspaceId(workspace.id)}
                  >
                    {activeWorkspaceId === workspace.id ? 'Current workspace' : 'Switch workspace'}
                  </Button>
                  <Button asChild variant="ghost" size="icon">
                    <Link
                      to={`/app/workspaces/${workspace.id}`}
                      aria-label={`Open ${workspace.name}`}
                    >
                      <ArrowUpRight />
                    </Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-6">
            <EmptyState
              icon={Building2}
              title="A shared place to begin"
              description="Create your first workspace, then add teams and projects."
            >
              <Button onClick={() => setCreating(true)}>
                <Plus />
                Create workspace
              </Button>
            </EmptyState>
          </Card>
        )}
      </QueryState>
      <Section title="Your invitations" className="mt-9">
        <QueryState query={invitations}>
          {invitations.data?.length ? (
            <div className="space-y-3">
              {invitations.data.map((invitation) => (
                <Card
                  key={invitation.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-5"
                >
                  <div>
                    <h3 className="font-semibold">{invitation.workspaceName}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      From {invitation.invitedByName} · Expires {dateLabel(invitation.expiresAt)}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Open the invitation link sent to {invitation.email} to accept or decline.
                    </p>
                  </div>
                  <Badge variant="outline">{invitation.role}</Badge>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No pending invitations.</p>
          )}
        </QueryState>
      </Section>
      {creating && (
        <Modal
          open
          onOpenChange={setCreating}
          title="Create workspace"
          description="Give your team a shared home."
        >
          <ResourceForm
            submitLabel="Create workspace"
            onSubmit={async (values) => {
              await managementApi.saveWorkspace(null, values)
              await refresh()
              setCreating(false)
            }}
          />
        </Modal>
      )}
    </PageContainer>
  )
}
