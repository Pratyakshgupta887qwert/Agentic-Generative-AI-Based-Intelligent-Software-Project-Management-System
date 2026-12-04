import { useId } from 'react'
import {
  BookOpen,
  Check,
  Circle,
  CircleAlert,
  FileText,
  FolderKanban,
  Layers3,
  ListChecks,
  MessageSquare,
  Sparkles,
  Target,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Progress } from '@/components/ui/progress.jsx'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { cn } from '@/lib/utils.js'

const previewLabels = {
  dashboard: 'Illustrative project dashboard',
  requirements: 'Illustrative requirements and user stories',
  backlog: 'Illustrative Agile backlog',
  sprint: 'Illustrative sprint plan',
  kanban: 'Illustrative Kanban board',
  knowledge: 'Illustrative project knowledge assistant',
  risk: 'Illustrative project risk review',
  analytics: 'Illustrative project analytics',
}
const sampleWork = [
  {
    id: 'ST-01',
    title: 'Create an onboarding checklist',
    owner: 'Example designer',
    points: 3,
    status: 'In progress',
  },
  {
    id: 'ST-02',
    title: 'Define the first project experience',
    owner: 'Example developer',
    points: 5,
    status: 'Ready',
  },
  {
    id: 'ST-03',
    title: 'Review acceptance criteria',
    owner: 'Example reviewer',
    points: 2,
    status: 'To do',
  },
]

function SampleTrend() {
  const id = useId().replaceAll(':', '')
  return (
    <svg
      viewBox="0 0 400 120"
      role="img"
      aria-label="Illustrative completion trend rising across six weeks"
      className="h-28 w-full"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--primary)" stopOpacity="0.2" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[25, 60, 95].map((y) => (
        <path key={y} d={`M8 ${y}H392`} stroke="var(--border)" strokeDasharray="3 4" />
      ))}
      <path
        d="M8 101C35 99 50 82 80 87S130 71 157 77S201 42 230 48S280 30 303 34S355 13 392 10V120H8Z"
        fill={`url(#${id})`}
      />
      <path
        d="M8 101C35 99 50 82 80 87S130 71 157 77S201 42 230 48S280 30 303 34S355 13 392 10"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
function BacklogPreview() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Product backlog</h3>
        <Badge variant="neutral">Example epic · Onboarding</Badge>
      </div>
      <Table aria-label="Sample backlog">
        <TableHeader>
          <TableRow>
            <TableHead>Story</TableHead>
            <TableHead>Estimate</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sampleWork.map((work) => (
            <TableRow key={work.id}>
              <TableCell>
                <span className="text-[10px] text-muted-foreground">{work.id}</span>
                <p className="mt-1 min-w-40 text-xs font-medium">{work.title}</p>
              </TableCell>
              <TableCell className="text-xs">{work.points} pts</TableCell>
              <TableCell>
                <Badge variant={work.status === 'In progress' ? 'default' : 'neutral'}>
                  {work.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Layers3 className="size-3.5 text-primary" />
        Idea → Epic → Story → Tasks
      </div>
    </div>
  )
}
function RequirementsPreview() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-medium">
          <Sparkles className="size-4 text-primary" />
          AI planning draft
        </span>
        <Badge variant="warning">Review required</Badge>
      </div>
      <Card className="p-4 shadow-none">
        <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          Example user story
        </p>
        <h3 className="text-sm font-semibold">Start a project with a clear goal</h3>
        <p className="mt-3 text-xs leading-6 text-muted-foreground">
          As a product owner, I want to capture a project goal so my team can align on the outcome
          before planning work.
        </p>
      </Card>
      <div className="rounded-xl border p-4">
        <p className="mb-3 text-xs font-medium">Acceptance criteria · Draft</p>
        <ul className="space-y-2.5">
          {[
            'A project goal can be reviewed by the team.',
            'Open questions remain visible alongside requirements.',
            'Suggestions are editable before approval.',
          ].map((item) => (
            <li key={item} className="flex gap-2 text-xs leading-5 text-muted-foreground">
              <Check className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <p className="text-[10px] leading-5 text-muted-foreground">
        Illustrative draft only. No AI provider is connected to this preview.
      </p>
    </div>
  )
}
function SprintPreview() {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] text-muted-foreground">Example sprint · 2 weeks</p>
          <h3 className="mt-1 text-sm font-semibold">A smoother first experience</h3>
        </div>
        <Badge>Planning</Badge>
      </div>
      <Card className="p-4 shadow-none">
        <div className="mb-3 flex justify-between text-xs">
          <span>Illustrative team capacity</span>
          <span className="font-medium">18 / 24 pts</span>
        </div>
        <Progress value={75} aria-label="Illustrative planned capacity" />
        <p className="mt-3 text-[10px] text-muted-foreground">
          Leave room for review, support, and unexpected work.
        </p>
      </Card>
      {sampleWork.slice(0, 2).map((work) => (
        <div key={work.id} className="flex items-center gap-3 rounded-lg border p-3">
          <Target className="size-4 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium">{work.title}</p>
            <p className="mt-1 text-[10px] text-muted-foreground">
              {work.id} · {work.points} points
            </p>
          </div>
          <Avatar name={work.owner} className="size-6 text-[8px]" />
        </div>
      ))}
    </div>
  )
}
function KanbanPreview() {
  const columns = [
    { title: 'To do', color: 'bg-muted-foreground', work: [sampleWork[2]] },
    { title: 'In progress', color: 'bg-primary', work: [sampleWork[0]] },
    { title: 'In review', color: 'bg-success', work: [sampleWork[1]] },
  ]
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold">A shared view of delivery</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        {columns.map(({ title, color, work }) => (
          <div key={title} className="min-w-0 rounded-xl bg-muted/65 p-3">
            <div className="mb-4 flex items-center gap-2 text-[10px] font-medium">
              <span className={`size-1.5 rounded-full ${color}`} />
              {title}
              <span className="ml-auto text-muted-foreground">1</span>
            </div>
            {work.map((item) => (
              <Card key={item.id} className="p-3 shadow-xs">
                <p className="text-[9px] text-muted-foreground">{item.id}</p>
                <p className="my-4 text-xs font-medium leading-5">{item.title}</p>
                <div className="flex items-center justify-between">
                  <Badge variant="neutral" className="text-[9px]">
                    {item.points} pts
                  </Badge>
                  <Avatar name={item.owner} className="size-5 text-[7px]" />
                </div>
              </Card>
            ))}
          </div>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground">
        Illustrative board. Cards are read-only in this website preview.
      </p>
    </div>
  )
}
function KnowledgePreview() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-medium">
        <MessageSquare className="size-4 text-primary" />
        Project knowledge
      </div>
      <div className="ml-5 rounded-xl bg-secondary p-4 text-xs leading-6">
        What should the first onboarding experience help a user do?
      </div>
      <Card className="p-4 shadow-none">
        <span className="mb-3 flex items-center gap-2 text-[10px] font-medium text-primary">
          <Sparkles className="size-3" />
          Illustrative answer
        </span>
        <p className="text-xs leading-6 text-muted-foreground">
          The first experience should help a user understand the project goal, find the next step,
          and see where to ask an open question.
        </p>
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-muted p-2.5 text-[10px] text-muted-foreground">
          <FileText className="size-3.5 shrink-0" />
          Example source: product-brief.md · §2
        </div>
      </Card>
      <p className="text-[10px] leading-5 text-muted-foreground">
        Sample response and reference. No documents are uploaded or queried here.
      </p>
    </div>
  )
}
function RiskPreview() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">Sprint health review</h3>
        <Badge variant="warning">Example risk</Badge>
      </div>
      <div className="rounded-xl border border-warning/25 bg-warning/5 p-4">
        <div className="flex items-start gap-3">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
          <div>
            <p className="text-xs font-semibold">A review dependency may affect scope</p>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              Two stories depend on an acceptance-criteria review before implementation can begin.
            </p>
          </div>
        </div>
      </div>
      <Card className="p-4 shadow-none">
        <p className="text-xs font-medium">Suggested action · Draft</p>
        <p className="mt-2 text-xs leading-6 text-muted-foreground">
          Discuss the review owner in sprint planning and adjust the commitment if the dependency is
          unresolved.
        </p>
      </Card>
      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
        <BookOpen className="size-3.5" />
        Carry the learning into the next retrospective.
      </div>
    </div>
  )
}
function AnalyticsPreview() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Sample stories', value: '18' },
          { label: 'Completed', value: '12' },
          { label: 'In review', value: '3' },
        ].map(({ label, value }) => (
          <Card key={label} className="min-w-0 p-3 shadow-none">
            <p className="text-[10px] leading-4 text-muted-foreground">{label}</p>
            <p className="mt-2 text-xl font-semibold">{value}</p>
          </Card>
        ))}
      </div>
      <div className="rounded-xl border p-4">
        <h3 className="mb-3 text-xs font-medium">Illustrative completion trend</h3>
        <SampleTrend />
        <div className="mt-3 flex justify-between text-[9px] text-muted-foreground">
          <span>Week 1</span>
          <span>Week 3</span>
          <span>Week 6</span>
        </div>
      </div>
      <p className="text-[10px] leading-5 text-muted-foreground">
        Sample values show the layout. They are not real project metrics.
      </p>
    </div>
  )
}
function DashboardPreview() {
  return (
    <Tabs defaultValue="overview">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-[10px] text-muted-foreground">Example project · Product launch</p>
          <h3 className="text-lg font-semibold tracking-tight">Everything, in focus.</h3>
        </div>
        <TabsList aria-label="Dashboard preview views">
          <TabsTrigger value="overview" className="px-2.5 text-xs">
            Overview
          </TabsTrigger>
          <TabsTrigger value="backlog" className="px-2.5 text-xs">
            Backlog
          </TabsTrigger>
          <TabsTrigger value="board" className="px-2.5 text-xs">
            Board
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="overview" className="mt-0">
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <AnalyticsPreview />
          <div className="space-y-4">
            <Card className="p-4 shadow-none">
              <span className="mb-3 flex items-center gap-2 text-xs font-medium">
                <Sparkles className="size-3.5 text-primary" />
                Your next planning conversation
              </span>
              <p className="text-xs leading-6 text-muted-foreground">
                Review the onboarding story drafts before committing work to the sprint.
              </p>
              <Badge className="mt-4" variant="outline">
                Human review, by design
              </Badge>
            </Card>
            <div className="rounded-xl border p-4">
              <p className="mb-3 text-xs font-medium">A clear next step</p>
              {sampleWork.slice(0, 2).map((work) => (
                <div key={work.id} className="mt-3 flex items-start gap-2 text-xs leading-5">
                  <Circle className="mt-1 size-3 shrink-0 text-muted-foreground" />
                  {work.title}
                </div>
              ))}
            </div>
          </div>
        </div>
      </TabsContent>
      <TabsContent value="backlog" className="mt-0">
        <BacklogPreview />
      </TabsContent>
      <TabsContent value="board" className="mt-0">
        <KanbanPreview />
      </TabsContent>
    </Tabs>
  )
}
export function ProductPreview({ variant = 'dashboard', compact = false, className }) {
  const content = {
    dashboard: DashboardPreview,
    requirements: RequirementsPreview,
    backlog: BacklogPreview,
    sprint: SprintPreview,
    kanban: KanbanPreview,
    knowledge: KnowledgePreview,
    risk: RiskPreview,
    analytics: AnalyticsPreview,
  }
  const Content = content[variant] || DashboardPreview
  return (
    <figure
      aria-label={previewLabels[variant] || previewLabels.dashboard}
      className={cn(
        'min-w-0 overflow-hidden rounded-2xl border bg-card shadow-[0_20px_60px_-35px_rgba(40,30,80,0.25)]',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-3">
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-1.5 rounded-full bg-border" />
          <span className="size-1.5 rounded-full bg-border" />
          <span className="size-1.5 rounded-full bg-border" />
        </span>
        <span className="text-[10px] text-muted-foreground">Product & Agile · UI preview</span>
        <Badge variant="outline" className="text-[9px]">
          Sample data
        </Badge>
      </div>
      <div className="flex">
        {variant === 'dashboard' && !compact && (
          <div className="hidden w-40 shrink-0 border-r bg-sidebar p-4 sm:block">
            <span className="mb-7 flex items-center gap-2 text-xs font-semibold">
              <Layers3 className="size-4 text-primary" />
              My workspace
            </span>
            {[
              { label: 'Overview', icon: ListChecks },
              { label: 'Backlog', icon: Layers3 },
              { label: 'Sprint plan', icon: Target },
              { label: 'Board', icon: FolderKanban },
            ].map(({ label, icon: Icon }, index) => (
              <div
                key={label}
                className={cn(
                  'mb-2 flex items-center gap-2 rounded-md px-2 py-2.5 text-[10px]',
                  index === 0
                    ? 'bg-card font-medium text-primary shadow-xs'
                    : 'text-muted-foreground',
                )}
              >
                <Icon className="size-3.5" />
                {label}
              </div>
            ))}
            <p className="mt-10 border-t pt-4 text-[10px] leading-5 text-muted-foreground">
              A shared plan.
              <br />A clearer next step.
            </p>
          </div>
        )}
        <div className={cn('min-w-0 flex-1 p-4 sm:p-6', compact && 'sm:p-5')}>
          <Content />
        </div>
      </div>
      <figcaption className="border-t bg-muted/20 px-4 py-2.5 text-[10px] leading-5 text-muted-foreground">
        Illustrative interface. Drafts, documents, and metrics are examples; project and AI features
        are not connected.
      </figcaption>
    </figure>
  )
}
