import { useQuery } from '@tanstack/react-query'
import { protectedRequest } from '@/services/auth-api.js'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'

export default function AdminPage() {
  const query = useQuery({
    queryKey: ['admin-access'],
    queryFn: () => protectedRequest('/api/users/admin/access'),
  })
  return (
    <PageContainer>
      <PageHeader title="Administration" description="Role access is verified by the API." />
      {query.isPending ? (
        <p role="status">Checking access…</p>
      ) : query.error ? (
        <p role="alert">{query.error.message}</p>
      ) : (
        <p>Administrator access confirmed.</p>
      )}
    </PageContainer>
  )
}
