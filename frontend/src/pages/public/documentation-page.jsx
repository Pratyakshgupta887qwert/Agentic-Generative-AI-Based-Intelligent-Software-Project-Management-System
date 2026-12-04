import { ArrowRight, BookOpen, Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer, PageHeader, Section } from '@/components/common/page.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { workflowSteps } from '@/constants/marketing.js'

export default function DocumentationPage() {
  return (
    <PageContainer className="max-w-5xl py-14 sm:py-18">
      <Badge variant="outline" className="mb-5">
        <BookOpen className="size-3" />
        Product guide · Preview edition
      </Badge>
      <PageHeader
        title="A guide to a clearer workflow."
        description="Explore what works in the current interface and the connected planning workflow the product is being built to support."
      />
      <Section title="What you can explore today">
        <Card className="space-y-4 p-6">
          {[
            'Public product pages, feature illustrations, and example pricing',
            'The responsive workspace sidebar and page navigation',
            'Account registration, sign in, password recovery, and profile management',
            'Light, dark, and system appearance preferences',
            'The component gallery and local form/feedback examples',
            'A validated contact-message preview that does not send data',
          ].map((item) => (
            <p key={item} className="flex items-start gap-3 text-sm leading-6">
              <Check className="mt-1 size-3.5 shrink-0 text-success" />
              {item}
            </p>
          ))}
          <Button asChild variant="outline" className="mt-3">
            <Link to="/app/dashboard">
              Open your workspace
              <ArrowRight />
            </Link>
          </Button>
        </Card>
      </Section>
      <Section
        title="The planned workflow"
        description="Project and AI operations will be connected in later milestones."
        className="mt-10"
      >
        <ol className="grid gap-5 sm:grid-cols-2">
          {workflowSteps.map(({ title, description }, index) => (
            <li key={title} className="rounded-xl border bg-card p-6">
              <span className="text-xs font-semibold text-primary">0{index + 1}</span>
              <h3 className="mt-4 text-base font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{description}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="A common language for planning" className="mt-10">
        <dl className="divide-y rounded-xl border bg-card px-6">
          {[
            {
              term: 'Epic',
              text: 'A larger product outcome that can be broken into related user stories.',
            },
            {
              term: 'User story',
              text: 'A description of a user need, usually supported by reviewable acceptance criteria.',
            },
            {
              term: 'Task',
              text: 'A concrete implementation step that contributes to a story or project outcome.',
            },
            {
              term: 'Sprint',
              text: 'A timeboxed planning and delivery cycle, with a team-agreed goal and scope.',
            },
            {
              term: 'AI draft',
              text: 'A suggestion to inspect, edit, approve, or reject—not an automatic project decision.',
            },
          ].map(({ term, text }) => (
            <div key={term} className="py-5">
              <dt className="text-sm font-semibold">{term}</dt>
              <dd className="mt-2 text-sm leading-7 text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <p className="mt-8 text-sm leading-7 text-muted-foreground">
        Continue with the{' '}
        <Link to="/features" className="font-medium text-primary">
          feature tour
        </Link>
        ,{' '}
        <Link to="/#faq" className="font-medium text-primary">
          FAQ
        </Link>
        , or{' '}
        <Link to="/contact" className="font-medium text-primary">
          contact form
        </Link>
        .
      </p>
    </PageContainer>
  )
}
