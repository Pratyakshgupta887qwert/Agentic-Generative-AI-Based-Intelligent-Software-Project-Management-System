import { ArrowRight, Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer, PageHeader, Section } from '@/components/common/page.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table.jsx'

const plans = [
  {
    name: 'Free',
    id: 'free',
    price: '$0',
    description: 'A clear foundation for your first ideas.',
    features: [
      'Core project and backlog concepts',
      'Example limit: 2 projects',
      'Basic Kanban and sprint views',
      'A starting point for solo planning',
    ],
  },
  {
    name: 'Pro',
    id: 'pro',
    price: '$12',
    description: 'More context for a focused builder.',
    features: [
      'Everything in the Free concept',
      'Example limit: 10 projects',
      'AI planning and knowledge tools',
      'Risk and progress insights',
    ],
  },
  {
    name: 'Team',
    id: 'team',
    price: '$24',
    description: 'A connected space for shared delivery.',
    features: [
      'Everything in the Pro concept',
      'Shared team workspaces',
      'Roles and project ownership',
      'Team planning and retrospective views',
    ],
  },
]
const comparisons = [
  ['Example project limit', '2', '10', 'Unlimited'],
  ['Backlog and Kanban', 'Included', 'Included', 'Included'],
  ['Sprint planning', 'Basic', 'Expanded', 'Team planning'],
  ['AI planning drafts', 'Limited concept', 'Included', 'Included'],
  ['Project knowledge assistant', '—', 'Included', 'Included'],
  ['Risk analysis and analytics', 'Basic concept', 'Expanded', 'Team views'],
  ['Shared workspaces and roles', '—', '—', 'Included'],
  ['Sprint retrospectives', 'Basic concept', 'Expanded', 'Team collaboration'],
]
export default function PricingPage() {
  return (
    <PageContainer className="py-14 sm:py-18">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="outline" className="mb-5">
          Example pricing · USD · Not available for purchase
        </Badge>
        <PageHeader
          title="Room for every stage of building."
          description="Explore Free, Pro, and Team plan concepts. These example prices and limits illustrate the product direction; final plans may change."
        />
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        {plans.map(({ name, id, price, description, features }) => (
          <Card
            key={id}
            className={`flex flex-col p-6 shadow-none sm:p-7 ${id === 'pro' ? 'border-primary/40 bg-secondary/20 ring-1 ring-primary/15' : ''}`}
          >
            <div className="mb-5 flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">{name}</h2>
              {id === 'pro' && <Badge>For growing ideas</Badge>}
            </div>
            <p className="min-h-12 text-sm leading-6 text-muted-foreground">{description}</p>
            <div className="mt-5">
              <span className="text-4xl font-semibold tracking-tight">{price}</span>
              <span className="ml-2 text-xs text-muted-foreground">/ user / month</span>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">Illustrative monthly price</p>
            <div className="my-7 border-t" />
            <ul className="mb-8 space-y-3">
              {features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-sm leading-6">
                  <Check className="mt-1 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              asChild
              variant={id === 'pro' ? 'default' : 'outline'}
              className="mt-auto w-full"
            >
              <Link to={`/register?plan=${id}`}>
                {id === 'free' ? 'Start with Free' : `Explore ${name}`}
                <ArrowRight />
              </Link>
            </Button>
          </Card>
        ))}
      </div>
      <p className="mt-5 text-center text-xs leading-6 text-muted-foreground">
        No payments or subscriptions are connected. Plan links open the account interface preview.
      </p>
      <Section
        title="Compare the plan concepts"
        description="Example capabilities and limits for discussion, not a billing agreement."
        className="mt-14"
      >
        <div className="overflow-hidden rounded-xl border bg-card">
          <Table aria-label="Illustrative plan comparison" className="min-w-[600px]">
            <TableHeader>
              <TableRow>
                <TableHead>Capability</TableHead>
                <TableHead>Free</TableHead>
                <TableHead>Pro</TableHead>
                <TableHead>Team</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comparisons.map(([name, ...values]) => (
                <TableRow key={name}>
                  <th scope="row" className="px-4 py-4 text-sm font-medium">
                    {name}
                  </th>
                  {values.map((value, index) => (
                    <TableCell key={index} className="text-xs text-muted-foreground">
                      {value}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Section>
      <div className="mt-10 rounded-xl border bg-muted/35 p-6">
        <h2 className="text-base font-semibold">Have a question about teams or pricing?</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Our{' '}
          <Link to="/#faq" className="font-medium text-primary">
            FAQ
          </Link>{' '}
          explains the current preview. You can also explore the{' '}
          <Link to="/contact" className="font-medium text-primary">
            contact form
          </Link>{' '}
          to prepare a question.
        </p>
      </div>
    </PageContainer>
  )
}
