import { useState } from 'react'
import {
  ArrowRight,
  Check,
  CircleHelp,
  Download,
  MoreHorizontal,
  Plus,
  Sparkles,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { PageContainer, PageHeader, Section } from '@/components/common/page.jsx'
import { ConfirmationDialog } from '@/components/common/confirmation-dialog.jsx'
import { DataTable } from '@/components/common/data-table.jsx'
import { EmptyState, ErrorState } from '@/components/common/states.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { TrendChart } from '@/components/charts/trend-chart.jsx'
import { Avatar } from '@/components/ui/avatar.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card.jsx'
import { DialogClose } from '@/components/ui/dialog.jsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.jsx'
import { Input, Label } from '@/components/ui/input.jsx'
import { Progress } from '@/components/ui/progress.jsx'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select.jsx'
import { Skeleton } from '@/components/ui/skeleton.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Tooltip } from '@/components/ui/tooltip.jsx'
import { componentInventory } from '@/constants/component-inventory.js'

const columns = [
  {
    accessorKey: 'name',
    header: 'Component',
    cell: (row) => <span className="font-medium">{row.name}</span>,
  },
  { accessorKey: 'category', header: 'Category' },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: (row) => (
      <Badge variant="success">
        <Check className="size-3" />
        {row.status}
      </Badge>
    ),
  },
]
const sampleSchema = z.object({
  name: z.string().trim().min(2, 'Enter at least 2 characters.').max(80),
  email: z.email('Enter a valid email address.'),
  note: z.string().max(200, 'Use at most 200 characters.'),
})

function PreviewForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(sampleSchema),
    defaultValues: { name: '', email: '', note: '' },
  })
  return (
    <Card className="p-6">
      <h3 className="mb-5 text-base font-semibold">A consistent form experience</h3>
      <form
        noValidate
        onSubmit={handleSubmit(() =>
          toast.success('Form preview validated', {
            description: 'Your example input is valid. Nothing was sent or saved.',
          }),
        )}
        className="space-y-5"
      >
        <FormField id="sample-name" label="Display name" required error={errors.name?.message}>
          <Input placeholder="Your name" {...register('name')} />
        </FormField>
        <FormField id="sample-email" label="Email" required error={errors.email?.message}>
          <Input type="email" placeholder="you@example.com" {...register('email')} />
        </FormField>
        <FormField
          id="sample-note"
          label="A short note"
          hint="Optional. Up to 200 characters."
          error={errors.note?.message}
        >
          <Textarea placeholder="A little context goes a long way…" {...register('note')} />
        </FormField>
        <Button type="submit">
          Validate preview
          <ArrowRight />
        </Button>
      </form>
    </Card>
  )
}

function FeedbackPatterns() {
  const [error, setError] = useState(true)
  return (
    <div className="space-y-8">
      <Section title="Toasts" description="Timely feedback without interrupting the flow.">
        <Card className="flex flex-wrap gap-3 p-6">
          <Button
            variant="outline"
            onClick={() =>
              toast.success('A little success', { description: 'This is a preview notification.' })
            }
          >
            Show success toast
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.error('An example error', {
                description: 'This is a feedback preview, not an application failure.',
              })
            }
          >
            Show error toast
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.info('Something to keep in mind', {
                description: 'This toast can be dismissed with its close button.',
              })
            }
          >
            Show info toast
          </Button>
        </Card>
      </Section>
      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Empty state">
          <EmptyState
            title="A fresh canvas."
            description="Use an empty state to explain what comes next, with one clear action."
          >
            <Button variant="outline" onClick={() => toast.info('Empty-state action preview')}>
              Explore an example
              <ArrowRight />
            </Button>
          </EmptyState>
        </Section>
        <Section title="Error and recovery">
          {error ? (
            <ErrorState
              title="A recoverable error"
              description="This is an example error state. Try the recovery action."
              onRetry={() => setError(false)}
            />
          ) : (
            <Card className="flex h-full min-h-56 flex-col items-center justify-center gap-4 p-8">
              <Check className="size-6 text-success" />
              <p className="text-sm font-medium">The preview recovered.</p>
              <Button variant="outline" onClick={() => setError(true)}>
                Show error preview
              </Button>
            </Card>
          )}
        </Section>
      </div>
      <Section
        title="Loading skeletons"
        description="A quiet placeholder while real content is loading."
      >
        <Card role="status" aria-label="Loading example" className="space-y-5 p-6">
          <span className="sr-only">Loading example</span>
          <div className="flex gap-4">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-3 w-2/3" />
        </Card>
      </Section>
    </div>
  )
}

export default function DesignSystemPage() {
  const [priority, setPriority] = useState('medium')
  const [progress, setProgress] = useState(42)
  const [confirmations, setConfirmations] = useState(0)
  return (
    <PageContainer>
      <PageHeader
        eyebrow="The building blocks"
        title="Thoughtful, by default."
        description="A shared visual language. Reusable pieces. One consistent experience, from the smallest detail to the bigger picture."
        actions={<Badge variant="outline">Design system · v1</Badge>}
      />
      <Tabs defaultValue="components">
        <TabsList aria-label="Design system sections">
          <TabsTrigger value="components">Components</TabsTrigger>
          <TabsTrigger value="foundations">Foundations</TabsTrigger>
          <TabsTrigger value="patterns">Forms & feedback</TabsTrigger>
        </TabsList>
        <TabsContent value="components" className="space-y-9">
          <Section title="Buttons" description="Clear actions, with a deliberate visual hierarchy.">
            <Card className="flex flex-wrap items-center gap-3 p-6">
              <Button onClick={() => toast.info('Primary action preview')}>
                <Plus />
                Primary
              </Button>
              <Button variant="secondary" onClick={() => toast.info('Secondary action preview')}>
                Secondary
              </Button>
              <Button variant="outline" onClick={() => toast.info('Outline action preview')}>
                <Download />
                Outline
              </Button>
              <Button variant="ghost" onClick={() => toast.info('Ghost action preview')}>
                Ghost
              </Button>
              <Button
                variant="destructive"
                onClick={() => toast.info('Destructive action preview')}
              >
                Destructive
              </Button>
              <Button disabled>Disabled</Button>
              <Button loading>Working</Button>
            </Card>
          </Section>
          <div className="grid gap-5 lg:grid-cols-2">
            <Section title="Inputs & selection">
              <Card className="space-y-5 p-6">
                <FormField
                  id="example-input"
                  label="A simple input"
                  hint="Labels stay visible. Hints add context."
                >
                  <Input placeholder="Give your idea a name" />
                </FormField>
                <div className="space-y-2.5">
                  <Label htmlFor="example-select">Example priority</Label>
                  <Select value={priority} onValueChange={setPriority}>
                    <SelectTrigger id="example-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">Selected: {priority}</p>
                </div>
              </Card>
            </Section>
            <Section title="Overlays & menus">
              <Card className="space-y-5 p-6">
                <p className="text-sm leading-6 text-muted-foreground">
                  Accessible focus management, keyboard navigation, and just enough space to make a
                  decision.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Modal
                    title="A little room to focus"
                    description="An example modal for reviewing a draft or editing details."
                    trigger={<Button variant="outline">Open dialog</Button>}
                    footer={
                      <>
                        <DialogClose asChild>
                          <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <DialogClose asChild>
                          <Button onClick={() => toast.success('Dialog action preview')}>
                            Looks good
                          </Button>
                        </DialogClose>
                      </>
                    }
                  >
                    <div className="rounded-lg bg-muted p-4 text-sm leading-6 text-muted-foreground">
                      This is sample content for the design system. Important actions should always
                      have a clear next step.
                    </div>
                  </Modal>
                  <ConfirmationDialog
                    title="Confirm this preview action?"
                    description="This example records a local confirmation. No project data changes."
                    trigger={<Button variant="outline">Open confirmation</Button>}
                    confirmLabel="Confirm preview"
                    onConfirm={() => {
                      setConfirmations((value) => value + 1)
                      toast.success('Preview confirmed')
                    }}
                  />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" aria-label="Example dropdown menu">
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuLabel>Example actions</DropdownMenuLabel>
                      <DropdownMenuItem onSelect={() => toast.info('Edit action preview')}>
                        Edit example
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => toast.info('Duplicate action preview')}>
                        Duplicate example
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem disabled>Unavailable action</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Tooltip content="A small detail, right when you need it.">
                    <Button variant="ghost">
                      <CircleHelp />
                      Hover for a tip
                    </Button>
                  </Tooltip>
                </div>
                <p aria-live="polite" className="text-xs text-muted-foreground">
                  Confirmed {confirmations} {confirmations === 1 ? 'time' : 'times'} in this
                  preview.
                </p>
              </Card>
            </Section>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Section title="Badges & avatars">
              <Card className="space-y-6 p-6">
                <div className="flex flex-wrap gap-2">
                  <Badge>Accent</Badge>
                  <Badge variant="neutral">Neutral</Badge>
                  <Badge variant="success">Success</Badge>
                  <Badge variant="warning">Attention</Badge>
                  <Badge variant="destructive">Error</Badge>
                  <Badge variant="outline">Outline</Badge>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <Avatar name="Preview visitor" className="size-12" />
                  <Avatar name="Design system" />
                  <Avatar name="Sample user" className="size-7 text-[10px]" />
                  <p className="text-xs text-muted-foreground">
                    Initials work when an image is unavailable.
                  </p>
                </div>
              </Card>
            </Section>
            <Section title="Progress">
              <Card className="space-y-5 p-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Sample progress</span>
                  <span className="text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} aria-label="Example completion" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(event) => setProgress(Number(event.target.value))}
                  aria-label="Adjust sample progress"
                  className="w-full accent-primary"
                />
                <p className="text-xs text-muted-foreground">
                  Move the slider to explore the progress component.
                </p>
              </Card>
            </Section>
          </div>
          <Section title="Cards & tabs">
            <div className="grid gap-5 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <span className="mb-3 flex size-9 items-center justify-center rounded-lg bg-secondary">
                    <Sparkles className="size-4 text-primary" />
                  </span>
                  <CardTitle>A consistent container</CardTitle>
                  <CardDescription>
                    A flexible card with a clear title, description, content, and action area.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Subtle borders and a quiet shadow create structure without adding visual noise.
                  </p>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" onClick={() => toast.info('Card action preview')}>
                    Example action
                    <ArrowRight />
                  </Button>
                </CardFooter>
              </Card>
              <Card className="p-6">
                <Tabs defaultValue="details">
                  <TabsList aria-label="Example tabs">
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="activity">Activity</TabsTrigger>
                  </TabsList>
                  <TabsContent value="details">
                    <h3 className="text-sm font-semibold">Everything in its place.</h3>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      Tabs keep related content together. Use the arrow keys to move between tabs.
                    </p>
                  </TabsContent>
                  <TabsContent value="activity">
                    <h3 className="text-sm font-semibold">A place for what's changed.</h3>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      This is illustrative tab content.
                    </p>
                  </TabsContent>
                </Tabs>
              </Card>
            </div>
          </Section>
          <Section
            title="Tables, search & pagination"
            description="A real inventory of the interface components, with local filtering and pagination."
          >
            <Card className="p-5 sm:p-6">
              <DataTable data={componentInventory} columns={columns} label="Component inventory" />
            </Card>
          </Section>
        </TabsContent>
        <TabsContent value="foundations" className="space-y-9">
          <Section
            title="A restrained palette"
            description="Semantic tokens adapt across light and dark themes."
          >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { name: 'Canvas', color: 'bg-background' },
                { name: 'Surface', color: 'bg-card' },
                { name: 'Accent', color: 'bg-primary' },
                { name: 'Muted', color: 'bg-muted' },
                { name: 'Success', color: 'bg-success' },
                { name: 'Attention', color: 'bg-warning' },
              ].map(({ name, color }) => (
                <Card key={name} className="overflow-hidden shadow-none">
                  <div className={`h-20 border-b ${color}`} />
                  <div className="px-3 py-4 text-xs font-medium">{name}</div>
                </Card>
              ))}
            </div>
          </Section>
          <Section title="Typography & spacing">
            <Card className="grid gap-8 p-7 sm:grid-cols-2">
              <div>
                <p className="text-3xl font-semibold tracking-tight">
                  Clear ideas.
                  <br />
                  Clearer type.
                </p>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  A system font stack keeps the interface fast and readable, without a remote font
                  dependency.
                </p>
              </div>
              <div className="flex flex-wrap items-end gap-5">
                {[4, 8, 12, 16, 24, 32].map((size) => (
                  <div key={size} className="space-y-3 text-center">
                    <div className="w-6 rounded bg-primary/20" style={{ height: size * 2 }} />
                    <span className="text-[10px] text-muted-foreground">{size}px</span>
                  </div>
                ))}
              </div>
            </Card>
          </Section>
          <Section title="Chart foundation">
            <Card className="p-6">
              <h3 className="mb-5 text-sm font-semibold">A reusable trend chart</h3>
              <TrendChart
                data={[
                  { label: 'Mon', value: 18 },
                  { label: 'Tue', value: 32 },
                  { label: 'Wed', value: 28 },
                  { label: 'Thu', value: 46 },
                  { label: 'Fri', value: 60 },
                ]}
              />
            </Card>
          </Section>
        </TabsContent>
        <TabsContent value="patterns" className="space-y-9">
          <Section
            title="Forms"
            description="Consistent labels, validation, focus, and feedback. This form is a local preview."
          >
            <PreviewForm />
          </Section>
          <FeedbackPatterns />
        </TabsContent>
      </Tabs>
    </PageContainer>
  )
}
