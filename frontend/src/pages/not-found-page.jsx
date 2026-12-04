import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer } from '@/components/common/page.jsx'
import { Button } from '@/components/ui/button.jsx'

export default function NotFoundPage({ application = false }) {
  return (
    <PageContainer className="py-20 text-center">
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
        404 · A small detour
      </p>
      <h1 className="text-4xl font-semibold tracking-tight">This page took a different path.</h1>
      <p className="mt-4 text-sm text-muted-foreground">Let's get you back to a familiar place.</p>
      <Button asChild variant="outline" className="mt-7">
        <Link to={application ? '/app/dashboard' : '/'}>
          <ArrowLeft />
          {application ? 'Back to overview' : 'Back to home'}
        </Link>
      </Button>
    </PageContainer>
  )
}
