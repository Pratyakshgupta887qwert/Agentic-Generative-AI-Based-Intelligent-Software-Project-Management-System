import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Plus, Pencil, Trash2, MailPlus } from 'lucide-react'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useWorkspace } from '@/contexts/workspace-context.js'
import { managementApi } from '@/services/management-api.js'
import { PageContainer, PageHeader, Section } from '@/components/common/page.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Avatar } from '@/components/ui/avatar.jsx'
import {
  ActivityList,
  DeletionDialog,
  ProjectCards,
  QueryState,
  ResourceForm,
} from '@/components/management/common.jsx'
import {
  isAdmin,
  nativeSelectClass,
  useManagementQuery,
  useRefreshManagement,
} from '@/components/management/hooks.js'

const inviteSchema = z.object({
  email: z.email('Enter a valid email address.').max(254),
  role: z.enum(['Member', 'Viewer']),
  teamId: z.string(),
})
function InviteForm({ workspaceId, teams, onDone }) {
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(inviteSchema),
    defaultValues: { email: '', role: 'Member', teamId: '' },
  })
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(async (values) => {
        setError('')
        try {
          await managementApi.invite(workspaceId, { ...values, teamId: values.teamId || null })
          await onDone()
        } catch (reason) {
          setError(reason.message)
        }
      })}
    >
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <FormField id="invite-email" label="Email address" required error={errors.email?.message}>
        <Input type="email" autoComplete="email" {...register('email')} />
      </FormField>
      <FormField id="invite-role" label="Workspace role">
        <select className={nativeSelectClass} {...register('role')}>
          <option value="Member">Member — create projects</option>
          <option value="Viewer">Viewer — read only</option>
        </select>
      </FormField>
      <FormField id="invite-team" label="Add to team">
        <select className={nativeSelectClass} {...register('teamId')}>
          <option value="">No team yet</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
      </FormField>
      <p className="text-xs leading-5 text-muted-foreground">
        The invitation expires in seven days. They must sign in with the invited email and open
        their invitation link.
      </p>
      <Button type="submit" loading={isSubmitting}>
        Send invitation
      </Button>
    </form>
  )
}
export default function WorkspaceDetailPage() {
  const { workspaceId } = useParams()
  const navigate = useNavigate()
  const { setActiveWorkspaceId } = useWorkspace()
  const refresh = useRefreshManagement()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [inviting, setInviting] = useState(false)
  const query = useManagementQuery(['workspace', workspaceId], () =>
    managementApi.workspace(workspaceId),
  )
  const members = useManagementQuery(
    ['members', workspaceId],
    () => managementApi.members(workspaceId),
    !!query.data,
  )
  const teams = useManagementQuery(
    ['teams', workspaceId],
    () => managementApi.teams(workspaceId),
    !!query.data,
  )
  const projects = useManagementQuery(
    ['workspace-projects', workspaceId],
    () => managementApi.projects({ workspaceId, pageSize: 6 }),
    !!query.data,
  )
  const activity = useManagementQuery(
    ['activity', workspaceId],
    () => managementApi.activity(workspaceId),
    !!query.data,
  )
  const invitations = useManagementQuery(
    ['sent-invitations', workspaceId],
    () => managementApi.sentInvitations(workspaceId),
    isAdmin(query.data),
  )
  const workspace = query.data
  const action = async (work) => {
    try {
      await work()
      await refresh()
    } catch (error) {
      toast.error(error.message)
    }
  }
  return (
    <PageContainer>
      <QueryState query={query}>
        {workspace && (
          <>
            <PageHeader
              eyebrow="Workspace"
              title={workspace.name}
              description={
                workspace.description || 'Manage the people and projects in this workspace.'
              }
              actions={
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setActiveWorkspaceId(workspaceId)
                      navigate('/app/dashboard')
                    }}
                  >
                    Switch to workspace
                  </Button>
                  {isAdmin(workspace) && (
                    <Button variant="outline" onClick={() => setEditing(true)}>
                      <Pencil />
                      Edit workspace
                    </Button>
                  )}
                </>
              }
            />
            <div className="mb-8 flex flex-wrap gap-3">
              <Badge variant="outline">{workspace.role}</Badge>
              <Badge variant="outline">{workspace.memberCount} members</Badge>
              <Badge variant="outline">{workspace.teamCount} teams</Badge>
              <Badge variant="outline">{workspace.projectCount} projects</Badge>
            </div>
            <Section
              title="Projects"
              actions={
                <Button asChild size="sm" disabled={workspace.role === 'Viewer'}>
                  <Link to={`/app/projects/create?workspaceId=${workspaceId}`}>
                    <Plus />
                    New project
                  </Link>
                </Button>
              }
            >
              <QueryState query={projects}>
                {projects.data?.items.length ? (
                  <ProjectCards projects={projects.data.items} />
                ) : (
                  <Card className="p-6 text-sm text-muted-foreground">
                    No projects in this workspace yet.
                  </Card>
                )}
              </QueryState>
            </Section>
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <Card className="p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="font-semibold">Workspace members</h2>
                  {isAdmin(workspace) && (
                    <Button variant="outline" size="sm" onClick={() => setInviting(true)}>
                      <MailPlus />
                      Invite
                    </Button>
                  )}
                </div>
                <QueryState query={members}>
                  <ul className="divide-y">
                    {members.data?.map((member) => (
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
                        {isAdmin(workspace) && member.role !== 'Owner' ? (
                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Role for ${member.fullName}`}
                              value={member.role}
                              className={`${nativeSelectClass} w-28`}
                              onChange={(event) =>
                                action(() =>
                                  managementApi.updateMember(
                                    workspaceId,
                                    member.userId,
                                    event.target.value,
                                  ),
                                )
                              }
                            >
                              {['Admin', 'Member', 'Viewer'].map((role) => (
                                <option key={role}>{role}</option>
                              ))}
                            </select>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Remove ${member.fullName}`}
                              onClick={() =>
                                action(() => managementApi.removeMember(workspaceId, member.userId))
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
                </QueryState>
              </Card>
              <Card className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-semibold">Teams</h2>
                  <Button asChild variant="link" size="sm">
                    <Link to={`/app/teams?workspaceId=${workspaceId}`}>Manage teams</Link>
                  </Button>
                </div>
                <QueryState query={teams}>
                  {teams.data?.length ? (
                    <ul className="divide-y">
                      {teams.data.map((team) => (
                        <li key={team.id} className="py-4">
                          <Link
                            to={`/app/teams?workspaceId=${workspaceId}&teamId=${team.id}`}
                            className="font-medium hover:text-primary"
                          >
                            {team.name}
                          </Link>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {team.memberCount} members · {team.projectCount} projects
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="py-5 text-sm text-muted-foreground">No teams yet.</p>
                  )}
                </QueryState>
              </Card>
            </div>
            {isAdmin(workspace) && (
              <Section title="Sent invitations" className="mt-8">
                <QueryState query={invitations}>
                  {invitations.data?.length ? (
                    <ul className="divide-y rounded-xl border bg-card px-5">
                      {invitations.data.map((invitation) => (
                        <li
                          key={invitation.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-4"
                        >
                          <div>
                            <p className="break-all text-sm font-medium">{invitation.email}</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {invitation.role} · {invitation.teamName || 'Workspace only'}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">{invitation.status}</Badge>
                            {invitation.status === 'Pending' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => action(() => managementApi.revoke(invitation.id))}
                              >
                                Revoke
                              </Button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No invitations have been sent.</p>
                  )}
                </QueryState>
              </Section>
            )}
            <Section title="Recent activity" className="mt-8">
              <Card className="px-6">
                <QueryState query={activity}>
                  <ActivityList items={activity.data} />
                </QueryState>
              </Card>
            </Section>
            {workspace.role === 'Owner' && (
              <Card className="mt-8 border-destructive/25 p-6">
                <h2 className="font-semibold">Delete workspace</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Remove its projects and teams first. Only the owner can permanently delete this
                  workspace.
                </p>
                <Button variant="destructive" className="mt-4" onClick={() => setDeleting(true)}>
                  <Trash2 />
                  Delete workspace
                </Button>
              </Card>
            )}
            {editing && (
              <Modal
                open
                onOpenChange={setEditing}
                title="Edit workspace"
                description="Keep the shared workspace details up to date."
              >
                <ResourceForm
                  initial={workspace}
                  onSubmit={async (values) => {
                    await managementApi.saveWorkspace(workspaceId, values)
                    await refresh()
                    setEditing(false)
                  }}
                />
              </Modal>
            )}
            {inviting && (
              <Modal
                open
                onOpenChange={setInviting}
                title="Invite to workspace"
                description="Invite a person by email and choose their access."
              >
                <InviteForm
                  workspaceId={workspaceId}
                  teams={teams.data || []}
                  onDone={async () => {
                    await refresh()
                    setInviting(false)
                    toast.success(
                      'Invitation created. Check configured email delivery or the local preview.',
                    )
                  }}
                />
              </Modal>
            )}
            {deleting && (
              <DeletionDialog
                kind="workspace"
                resource={workspace}
                onClose={() => setDeleting(false)}
                onDelete={async (name) => {
                  await managementApi.deleteWorkspace(workspaceId, name)
                  await refresh()
                  navigate('/app/workspaces')
                }}
              />
            )}
          </>
        )}
      </QueryState>
    </PageContainer>
  )
}
