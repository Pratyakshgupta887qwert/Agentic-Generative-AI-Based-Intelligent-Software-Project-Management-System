import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, UsersRound, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useWorkspace } from '@/contexts/workspace-context.js'
import { managementApi } from '@/services/management-api.js'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { EmptyState } from '@/components/common/states.jsx'
import { Avatar } from '@/components/ui/avatar.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import {
  DeletionDialog,
  NoWorkspace,
  QueryState,
  ResourceForm,
} from '@/components/management/common.jsx'
import {
  isAdmin,
  nativeSelectClass,
  useManagementQuery,
  useRefreshManagement,
} from '@/components/management/hooks.js'

function TeamDetails({ teamId, workspaceId, onClose }) {
  const query = useManagementQuery(['team', teamId], () => managementApi.team(teamId))
  const members = useManagementQuery(['members', workspaceId], () =>
    managementApi.members(workspaceId),
  )
  const refresh = useRefreshManagement()
  const [userId, setUserId] = useState('')
  const [role, setRole] = useState('Member')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const run = async (work) => {
    setPending(true)
    setError('')
    try {
      await work()
      await refresh()
    } catch (reason) {
      setError(reason.message)
    } finally {
      setPending(false)
    }
  }
  const team = query.data
  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={team?.name || 'Team members'}
      description="View the team and manage its workspace members."
      className="max-w-2xl"
    >
      <QueryState query={query}>
        {team && (
          <>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <ul className="divide-y">
              {team.members.map((member) => (
                <li
                  key={member.userId}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={member.fullName} src={member.profileImageUrl} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{member.fullName}</p>
                      <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                  {team.canManage ? (
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Team role for ${member.fullName}`}
                        className={`${nativeSelectClass} w-28`}
                        value={member.role}
                        disabled={pending}
                        onChange={(event) =>
                          run(() =>
                            managementApi.setTeamMember(teamId, {
                              userId: member.userId,
                              role: event.target.value,
                            }),
                          )
                        }
                      >
                        <option>Lead</option>
                        <option>Member</option>
                      </select>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={pending}
                        aria-label={`Remove ${member.fullName} from team`}
                        onClick={() =>
                          run(() => managementApi.removeTeamMember(teamId, member.userId))
                        }
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  ) : (
                    <Badge variant="outline">{member.role}</Badge>
                  )}
                </li>
              ))}
            </ul>
            {team.canManage && (
              <form
                className="space-y-4 border-t pt-5"
                onSubmit={async (event) => {
                  event.preventDefault()
                  if (!userId) return
                  await run(() => managementApi.setTeamMember(teamId, { userId, role }))
                  setUserId('')
                }}
              >
                <h3 className="text-sm font-semibold">Add a workspace member</h3>
                <QueryState query={members}>
                  <FormField id="team-member" label="Workspace member">
                    <select
                      className={nativeSelectClass}
                      value={userId}
                      onChange={(event) => setUserId(event.target.value)}
                    >
                      <option value="">Choose a person</option>
                      {members.data?.map((member) => (
                        <option key={member.userId} value={member.userId}>
                          {member.fullName} ({member.email})
                        </option>
                      ))}
                    </select>
                  </FormField>
                </QueryState>
                <FormField id="team-role" label="Team role">
                  <select
                    className={nativeSelectClass}
                    value={role}
                    onChange={(event) => setRole(event.target.value)}
                  >
                    <option>Member</option>
                    <option>Lead</option>
                  </select>
                </FormField>
                <Button type="submit" loading={pending} disabled={!userId}>
                  Add member
                </Button>
              </form>
            )}
          </>
        )}
      </QueryState>
    </Modal>
  )
}
export default function TeamsPage() {
  const [search, setSearch] = useSearchParams()
  const { activeWorkspaceId, workspaces, isPending } = useWorkspace()
  const workspaceId = search.get('workspaceId') || activeWorkspaceId
  const workspace = workspaces.find((item) => item.id === workspaceId)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [selectedTeamId, setSelectedTeamId] = useState(search.get('teamId'))
  const refresh = useRefreshManagement()
  const query = useManagementQuery(
    ['teams', workspaceId],
    () => managementApi.teams(workspaceId),
    !isPending && !!workspaceId,
  )
  const closeDetails = () => {
    setSelectedTeamId(null)
    if (search.has('teamId')) {
      search.delete('teamId')
      setSearch(search, { replace: true })
    }
  }
  return (
    <PageContainer>
      <PageHeader
        title="Teams"
        description={
          workspace
            ? `The people delivering projects in ${workspace.name}.`
            : 'Build teams from your workspace members.'
        }
        actions={
          isAdmin(workspace) && (
            <Button onClick={() => setEditing({})}>
              <Plus />
              Create team
            </Button>
          )
        }
      />
      {!workspaceId && !isPending ? (
        <NoWorkspace />
      ) : (
        <QueryState query={query}>
          {query.data?.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {query.data.map((team) => (
                <Card key={team.id} className="p-6 shadow-none">
                  <div className="mb-5 flex items-center justify-between">
                    <UsersRound className="size-6 text-primary" />
                    <Badge variant="outline">{team.memberCount} members</Badge>
                  </div>
                  <h2 className="truncate text-lg font-semibold">{team.name}</h2>
                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
                    {team.description || 'A team ready for its next project.'}
                  </p>
                  <p className="mt-4 text-xs text-muted-foreground">
                    Assigned to {team.projectCount} projects
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
                    <Button variant="outline" size="sm" onClick={() => setSelectedTeamId(team.id)}>
                      View members
                    </Button>
                    {team.canManage && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${team.name}`}
                          onClick={() => setEditing(team)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${team.name}`}
                          onClick={() => setDeleting(team)}
                        >
                          <Trash2 />
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-6">
              <EmptyState
                icon={UsersRound}
                title="No teams yet"
                description="Workspace administrators can create teams and add existing members."
              >
                {isAdmin(workspace) && (
                  <Button onClick={() => setEditing({})}>
                    <Plus />
                    Create team
                  </Button>
                )}
              </EmptyState>
            </Card>
          )}
        </QueryState>
      )}
      {editing && (
        <Modal
          open
          onOpenChange={(open) => {
            if (!open) setEditing(null)
          }}
          title={editing.id ? 'Edit team' : 'Create team'}
          description="Choose a clear name and purpose for this team."
        >
          <ResourceForm
            initial={editing}
            submitLabel={editing.id ? 'Save team' : 'Create team'}
            onSubmit={async (values) => {
              await managementApi.saveTeam(workspaceId, editing.id, values)
              await refresh()
              setEditing(null)
              toast.success('Team saved.')
            }}
          />
        </Modal>
      )}
      {deleting && (
        <DeletionDialog
          kind="team"
          resource={deleting}
          onClose={() => setDeleting(null)}
          description="Unassign this team from its projects before deleting it. Workspace memberships will remain."
          onDelete={async (name) => {
            await managementApi.deleteTeam(deleting.id, name)
            await refresh()
          }}
        />
      )}
      {selectedTeamId && workspaceId && (
        <TeamDetails
          key={selectedTeamId}
          teamId={selectedTeamId}
          workspaceId={workspaceId}
          onClose={closeDetails}
        />
      )}
    </PageContainer>
  )
}
