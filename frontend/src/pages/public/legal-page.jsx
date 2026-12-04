import { FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Card } from '@/components/ui/card.jsx'
import { legalPolicies } from '@/constants/legal-policies.js'

export default function LegalPage({ policy }) {
  const document = legalPolicies[policy]
  return (
    <PageContainer className="py-14 sm:py-18">
      <div className="max-w-3xl">
        <Badge variant="warning" className="mb-5">
          <FileText className="size-3" />
          Draft policy · Not legally reviewed
        </Badge>
        <PageHeader
          eyebrow="Draft v0.1 · For review"
          title={document.title}
          description={document.introduction}
        />
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[240px_1fr]">
        <Card className="p-5 shadow-none lg:sticky lg:top-24">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            On this page
          </h2>
          <nav aria-label={`${document.title} contents`}>
            <ol className="space-y-3">
              {document.sections.map(({ id, title }, index) => (
                <li key={id}>
                  <Link
                    className="text-xs leading-5 text-muted-foreground hover:text-primary"
                    to={`/${policy}#${id}`}
                  >
                    {index + 1}. {title}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </Card>
        <div className="max-w-3xl space-y-10">
          {document.sections.map(({ id, title, paragraphs }, index) => (
            <section
              key={id}
              id={id}
              tabIndex={-1}
              aria-labelledby={`policy-${id}`}
              className="space-y-4 outline-none"
            >
              <h2 id={`policy-${id}`} className="text-xl font-semibold tracking-tight">
                {index + 1}. {title}
              </h2>
              {paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-sm leading-7 text-muted-foreground">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
          <div className="flex flex-wrap gap-x-6 gap-y-3 border-t pt-6 text-sm">
            <Link
              className="font-medium text-primary"
              to={policy === 'privacy' ? '/terms' : '/privacy'}
            >
              {policy === 'privacy' ? 'Draft Terms of Service' : 'Draft Privacy Policy'}
            </Link>
            <Link className="text-muted-foreground hover:text-primary" to="/contact">
              Contact form preview
            </Link>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
