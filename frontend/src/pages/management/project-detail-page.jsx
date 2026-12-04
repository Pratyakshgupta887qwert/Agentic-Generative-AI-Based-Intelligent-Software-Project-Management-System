import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Archive, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { managementApi } from '@/services/management-api.js'
import { useWorkspace } from '@/contexts/workspace-context.js'
import { PageContainer, PageHeader, Section } from '@/components/common/page.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { PageSkeleton } from '@/components/common/states.jsx'
import { ProjectForm } from '@/components/management/project-form.jsx'
import { ActivityList, DeletionDialog, QueryState } from '@/components/management/common.jsx'
import {
  dateLabel,
  statusNames,
  useManagementQuery,
  useRefreshManagement,
} from '@/components/management/hooks.js'

export function CreateProjectPage() {
  const [search] = useSearchParams()
  const { isPending } = useWorkspace()
  const refresh = useRefreshManagement()
  const navigate = useNavigate()
  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        title="Create project"
        description="Define your goals, bring in a team, and choose your initial workflow."
      />
      {isPending ? (
        <PageSkeleton />
      ) : (
        <Card className="p-6 sm:p-8">
          <ProjectForm
            preferredWorkspaceId={search.get('workspaceId')}
            onSubmit={async (values) => {
              const project = await managementApi.saveProject(null, values)
              await refresh()
              navigate(`/app/projects/${project.id}`)
            }}
          />
        </Card>
      )}
    </PageContainer>
  )
}
export default function ProjectDetailPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const refresh = useRefreshManagement()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [archiving, setArchiving] = useState(false)
  const query = useManagementQuery(['project', projectId], () => managementApi.project(projectId))
  const project = query.data
  const activity = useManagementQuery(
    ['project-activity', projectId],
    () => managementApi.activity(project.workspaceId),
    !!project,
  )
  return (
    <PageContainer>
      <QueryState query={query}>
        {project && (
          <>
            <PageHeader
              eyebrow={project.workspaceName}
              title={project.name}
              description={
                project.description || 'Add a description to give your team shared context.'
              }
              actions={
                project.canManage && (
                  <>
                    <Button variant="outline" onClick={() => setEditing(true)}>
                      <Pencil />
                      Edit project
                    </Button>
                    {project.status !== 'Archived' && (
                      <Button
                        variant="outline"
                        loading={archiving}
                        onClick={async () => {
                          setArchiving(true)
                          try {
                            await managementApi.archiveProject(projectId)
                            await refresh()
                            toast.success('Project archived.')
                          } catch (error) {
                            toast.error(error.message)
                          } finally {
                            setArchiving(false)
                          }
                        }}
                      >
                        <Archive />
                        Archive project
                      </Button>
                    )}
                  </>
                )
              }
            />
            <div className="mb-8 flex flex-wrap gap-3">
              <Badge variant={project.status === 'Active' ? 'success' : 'outline'}>
                {statusNames[project.status]}
              </Badge>
              <Badge variant="outline">{project.methodology}</Badge>
              <Badge variant="outline">{project.teamName || 'No team assigned'}</Badge>
            </div>
            <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
              <Card className="p-6 sm:p-8">
                <h2 className="text-lg font-semibold">Project goals</h2>
                <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
                  {project.goals || 'No goals have been added yet.'}
                </p>
              </Card>
              <Card className="p-6 sm:p-8">
                <h2 className="text-lg font-semibold">Project details</h2>
                <dl className="mt-5 space-y-4 text-sm">
                  {[
                    ['Owner', project.ownerName],
                    ['Team', project.teamName || 'Unassigned'],
                    ['Start date', dateLabel(project.startDate)],
                    ['End date', dateLabel(project.endDate)],
                    ['Created', dateLabel(project.createdAt)],
                    ['Last updated', dateLabel(project.updatedAt)],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="mt-1 font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  to={`/app/workspaces/${project.workspaceId}`}
                  className="mt-6 inline-block text-sm text-primary"
                >
                  View workspace
                </Link>
              </Card>
            </div>
            <Section title="Recent project activity" className="mt-8">
              <Card className="px-6">
                <QueryState query={activity}>
                  <ActivityList
                    items={activity.data?.filter((item) => item.projectId === projectId)}
                  />
                </QueryState>
              </Card>
            </Section>
            {project.canManage && (
              <Card className="mt-8 border-destructive/25 p-6">
                <h2 className="font-semibold">Permanent deletion</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Archive the project before deleting it. Projects containing task records are
                  protected from deletion.
                </p>
                <Button
                  variant="destructive"
                  className="mt-4"
                  disabled={project.status !== 'Archived'}
                  onClick={() => setDeleting(true)}
                >
                  <Trash2 />
                  Delete project
                </Button>
              </Card>
            )}
            {editing && (
              <Modal
                open
                onOpenChange={setEditing}
                title="Edit project"
                description="Update the project plan and team assignment."
                className="max-w-2xl"
              >
                <ProjectForm
                  initial={project}
                  onSubmit={async (values) => {
                    await managementApi.saveProject(projectId, values)
                    await refresh()
                    setEditing(false)
                  }}
                />
              </Modal>
            )}
            {deleting && (
              <DeletionDialog
                kind="project"
                resource={project}
                onClose={() => setDeleting(false)}
                onDelete={async (name) => {
                  await managementApi.deleteProject(projectId, name)
                  await refresh()
                  navigate('/app/projects')
                }}
              />
            )}
          </>
        )}
      </QueryState>
    </PageContainer>
  )
}
