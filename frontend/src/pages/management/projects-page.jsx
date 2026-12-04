import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderKanban, Plus, Search } from 'lucide-react'
import { useWorkspace } from '@/contexts/workspace-context.js'
import { managementApi } from '@/services/management-api.js'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { EmptyState } from '@/components/common/states.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { NoWorkspace, ProjectCards, QueryState } from '@/components/management/common.jsx'
import {
  nativeSelectClass,
  statusNames,
  useManagementQuery,
} from '@/components/management/hooks.js'

export default function ProjectsPage() {
  const { activeWorkspaceId, activeWorkspace, isPending } = useWorkspace()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [pagination, setPagination] = useState({ workspaceId: activeWorkspaceId, page: 1 })
  const page = pagination.workspaceId === activeWorkspaceId ? pagination.page : 1
  const setPage = (value) => setPagination({ workspaceId: activeWorkspaceId, page: value })
  const query = useManagementQuery(
    ['projects', activeWorkspaceId, search, status, page],
    () => managementApi.projects({ workspaceId: activeWorkspaceId, search, status, page }),
    !isPending && !!activeWorkspaceId,
  )
  const canCreate = activeWorkspace?.role !== 'Viewer'
  return (
    <PageContainer>
      <PageHeader
        title="Projects"
        description={
          activeWorkspace
            ? `Plan and track delivery in ${activeWorkspace.name}.`
            : 'Turn product goals into shared plans.'
        }
        actions={
          activeWorkspaceId &&
          canCreate && (
            <Button asChild>
              <Link to="/app/projects/create">
                <Plus />
                Create project
              </Link>
            </Button>
          )
        }
      />
      {!activeWorkspaceId && !isPending ? (
        <NoWorkspace />
      ) : (
        <>
          <div className="mb-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                aria-label="Search projects"
                placeholder="Search projects by name or description…"
                className="pl-10"
                value={search}
                maxLength={200}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
              />
            </div>
            <select
              aria-label="Filter projects by status"
              className={`${nativeSelectClass} sm:w-44`}
              value={status}
              onChange={(event) => {
                setStatus(event.target.value)
                setPage(1)
              }}
            >
              <option value="">All statuses</option>
              {Object.entries(statusNames).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <QueryState query={query}>
            {query.data && (
              <>
                {query.data.items.length ? (
                  <ProjectCards projects={query.data.items} />
                ) : (
                  <Card className="p-6">
                    <EmptyState
                      icon={FolderKanban}
                      title={
                        search || status ? 'No matching projects' : 'Create your first project'
                      }
                      description={
                        search || status
                          ? 'Try a different search or status filter.'
                          : 'Add goals, choose a team, and select Scrum or Kanban.'
                      }
                    >
                      {canCreate && (
                        <Button asChild>
                          <Link to="/app/projects/create">Create project</Link>
                        </Button>
                      )}
                    </EmptyState>
                  </Card>
                )}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
                  <p>
                    {query.data.totalCount} projects
                    {activeWorkspace ? ` in ${activeWorkspace.name}` : ''}
                  </p>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Previous
                    </Button>
                    <span>Page {page}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page * query.data.pageSize >= query.data.totalCount}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </>
            )}
          </QueryState>
        </>
      )}
    </PageContainer>
  )
}
