import { ArrowRight, Layers3, ShieldCheck, Sparkles, Target, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer, PageHeader, Section } from '@/components/common/page.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { CtaSection } from '@/components/marketing/cta-section.jsx'

export default function AboutPage() {
  return (
    <>
      <PageContainer className="py-14 sm:py-18">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <PageHeader
              eyebrow="The product vision"
              title="A shared plan. A stronger team."
              description="We believe good software delivery starts with shared context, clear priorities, and people who understand the plan."
            />
            <p className="text-sm leading-7 text-muted-foreground">
              AI Product & Agile Development Manager is being built to connect product ideas,
              requirements, Agile planning, and project knowledge in one focused experience. The aim
              is to make the path from intention to implementation easier to see.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link to="/features">
                Explore the product direction
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <Card className="bg-secondary/25 p-7 shadow-none">
            <Target className="mb-7 size-6 text-primary" />
            <h2 className="text-2xl font-semibold tracking-tight">Our mission</h2>
            <p className="mt-4 text-base leading-7">
              Help software teams turn uncertain ideas into structured plans, collaborate with
              clearer context, and learn from the work they deliver.
            </p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              AI should remove friction from the first draft. Agile should keep the team close to
              feedback. Neither should remove the need for thoughtful human decisions.
            </p>
          </Card>
        </div>
        <Section
          title="Why this platform exists"
          description="Requirements, backlog decisions, sprint plans, and documentation often live in different places. The team spends time rebuilding context instead of using it."
          className="mt-14"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              {
                icon: Layers3,
                title: 'Connect the intent to the work',
                text: 'Keep the project goal linked to requirements, stories, tasks, and the decisions behind them.',
              },
              {
                icon: Users,
                title: 'Make planning a shared conversation',
                text: 'Give the team a consistent language for scope, ownership, priorities, and capacity.',
              },
              {
                icon: Sparkles,
                title: 'Give AI a useful, bounded role',
                text: 'Use project context to draft suggestions, surface questions, and explain possible next steps.',
              },
              {
                icon: ShieldCheck,
                title: 'Keep approval with people',
                text: 'Make important recommendations reviewable, editable, and subject to user approval.',
              },
            ].map(({ icon: Icon, title, text }) => (
              <Card key={title} className="p-6 shadow-none">
                <Icon className="mb-5 size-5 text-primary" />
                <h3 className="text-base font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{text}</p>
              </Card>
            ))}
          </div>
        </Section>
        <Section
          title="How AI and Agile work together"
          description="AI helps organize the context. Agile brings the team, the feedback, and the delivery rhythm."
          className="mt-14"
        >
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Describe',
                text: 'Start with a product idea and the problem it should solve.',
              },
              {
                title: 'Draft',
                text: 'Use AI to suggest requirements, stories, tasks, and open questions.',
              },
              { title: 'Review', text: 'Refine the suggestions and agree on a team-owned plan.' },
              {
                title: 'Deliver & learn',
                text: 'Plan a sprint, follow the work, and carry the learning forward.',
              },
            ].map(({ title, text }, index) => (
              <li key={title} className="rounded-xl border p-5">
                <span className="text-xs font-semibold text-primary">0{index + 1}</span>
                <h3 className="mt-4 text-sm font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </Section>
        <div className="mt-14 rounded-xl border bg-muted/35 p-6">
          <Badge variant="outline">Academic project · Product in development</Badge>
          <h2 className="mt-4 text-base font-semibold">
            Agentic Generative AI-Based Intelligent Software Project Management System
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            This website presents the product vision and its frontend experience. It does not
            represent an established company history, customer base, or production track record.
          </p>
        </div>
      </PageContainer>
      <CtaSection title="See the foundation. Imagine your next workflow." />
    </>
  )
}
