import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { managementApi } from '@/services/management-api.js'
import { useAuth } from '@/contexts/auth-context.js'
import { PageContainer } from '@/components/common/page.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { QueryState } from '@/components/management/common.jsx'
import {
  dateLabel,
  useManagementQuery,
  useRefreshManagement,
} from '@/components/management/hooks.js'

export default function InvitationPage() {
  const { invitationId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [token] = useState(() => new URLSearchParams(location.hash.slice(1)).get('token') || '')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const query = useManagementQuery(['invitation', invitationId], () =>
    managementApi.invitation(invitationId),
  )
  const refresh = useRefreshManagement()
  useEffect(() => {
    if (location.hash) navigate(location.pathname, { replace: true })
  }, [location.hash, location.pathname, navigate])
  const respond = async (decision) => {
    setPending(true)
    setError('')
    try {
      await managementApi.respond(invitationId, token, decision)
      await refresh()
      setMessage(
        decision === 'Accept'
          ? 'Invitation accepted. Your workspace is ready.'
          : 'Invitation declined.',
      )
    } catch (reason) {
      setError(reason.message)
    } finally {
      setPending(false)
    }
  }
  return (
    <PageContainer className="max-w-2xl">
      <Card className="p-6 sm:p-8">
        <QueryState query={query}>
          {query.data && (
            <>
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-primary">
                Workspace invitation
              </p>
              <h1 className="text-3xl font-semibold">Join {query.data.workspaceName}</h1>
              <p className="mt-3 text-sm text-muted-foreground">
                {query.data.invitedByName} invited {user.email} as a {query.data.role.toLowerCase()}
                {query.data.teamName ? ` in ${query.data.teamName}` : ''}.
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Expires {dateLabel(query.data.expiresAt)}
              </p>
              {error && (
                <p role="alert" className="mt-5 text-sm text-destructive">
                  {error}
                </p>
              )}
              {message ? (
                <p role="status" className="mt-6 text-sm text-primary">
                  {message}
                </p>
              ) : query.data.status !== 'Pending' ? (
                <p className="mt-6 text-sm">
                  This invitation is {query.data.status.toLowerCase()}.
                </p>
              ) : !token ? (
                <p role="alert" className="mt-6 text-sm">
                  Open the original invitation email link to accept or decline. Refreshing this page
                  clears the invitation token.
                </p>
              ) : (
                <div className="mt-6 flex gap-3">
                  <Button loading={pending} onClick={() => respond('Accept')}>
                    Accept invitation
                  </Button>
                  <Button variant="outline" disabled={pending} onClick={() => respond('Reject')}>
                    Decline invitation
                  </Button>
                </div>
              )}
              <Button asChild variant="link" className="mt-6">
                <Link to="/app/workspaces">Go to workspaces</Link>
              </Button>
            </>
          )}
        </QueryState>
      </Card>
    </PageContainer>
  )
}
