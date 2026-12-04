import {
  BookOpen,
  BrainCircuit,
  ChartNoAxesCombined,
  CircleAlert,
  FileText,
  FolderKanban,
  GitBranch,
  Layers3,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react'

export const productDescription =
  'An AI-powered Agile project management platform that transforms product ideas into structured requirements, actionable backlogs and smarter sprint plans.'

export const challenges = [
  {
    icon: FileText,
    title: 'Unclear requirements',
    description: 'Ideas arrive as scattered notes, leaving teams to guess what success looks like.',
  },
  {
    icon: Target,
    title: 'Poor sprint planning',
    description:
      'Ambitious sprint commitments lose touch with capacity, priorities, and dependencies.',
  },
  {
    icon: Layers3,
    title: 'Unorganized backlogs',
    description: 'Stories, tasks, and priorities compete for attention without a clear structure.',
  },
  {
    icon: CircleAlert,
    title: 'Missed deadlines',
    description:
      'Hidden risks and blocked work surface after the delivery plan has already slipped.',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'Lack of project visibility',
    description:
      'It takes another meeting to understand what moved, what stalled, and what needs help.',
  },
  {
    icon: BookOpen,
    title: 'Fragmented documentation',
    description:
      'The context behind a decision gets lost across documents, chats, and planning tools.',
  },
]

export const featureHighlights = [
  {
    icon: BrainCircuit,
    title: 'AI Requirement Analysis',
    description:
      'Turn a product idea into a clearer set of functional and non-functional requirements.',
    to: '/features#ai-planning',
  },
  {
    icon: FileText,
    title: 'User Story Generation',
    description: 'Draft user stories and acceptance criteria that your team can review and refine.',
    to: '/features#requirements',
  },
  {
    icon: GitBranch,
    title: 'Automated Task Breakdown',
    description: 'Connect stories to practical implementation steps, with dependencies in view.',
    to: '/features#backlog',
  },
  {
    icon: Target,
    title: 'Sprint Planning',
    description: 'Bring priorities, estimates, and team capacity into one planning conversation.',
    to: '/features#sprint-planning',
  },
  {
    icon: FolderKanban,
    title: 'Kanban Project Management',
    description: 'Make ownership, work in progress, and blockers easy to see on a shared board.',
    to: '/features#kanban',
  },
  {
    icon: MessageSquare,
    title: 'AI Knowledge Assistant',
    description: 'Find answers in project documents and keep the supporting context close.',
    to: '/features#knowledge-assistant',
  },
  {
    icon: CircleAlert,
    title: 'Risk Analysis',
    description: 'Surface potential delivery risks early, with recommendations for human review.',
    to: '/features#risk-analysis',
  },
  {
    icon: Users,
    title: 'Sprint Retrospectives',
    description: 'Reflect on what worked, what got in the way, and what to improve next.',
    to: '/features#risk-analysis',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'Project Analytics',
    description: 'Connect sprint progress and workload signals to better team decisions.',
    to: '/features#analytics',
  },
]

export const workflowSteps = [
  {
    title: 'Create your project.',
    description:
      'Give the work a shared home, define its purpose, and bring your team into the picture.',
  },
  {
    title: 'Describe your product idea.',
    description:
      'Start with the problem, the people you are building for, and the outcome you want.',
  },
  {
    title: 'Generate and review AI recommendations.',
    description:
      'Review requirements, stories, and tasks as editable drafts. Your team approves the plan.',
  },
  {
    title: 'Plan sprints and track delivery.',
    description:
      'Set a realistic sprint focus, follow the board, and learn from each delivery cycle.',
  },
]

export const featureSections = [
  {
    id: 'ai-planning',
    icon: BrainCircuit,
    eyebrow: 'AI-powered planning',
    title: 'Start with an idea. Give it structure.',
    description:
      'Describe the product in your own words. AI-assisted planning is designed to draft requirements, identify open questions, and suggest a practical starting point—without taking decisions away from your team.',
    points: [
      'Requirement analysis from a product brief',
      'Editable suggestions and open questions',
      'Review, approve, or reject before important changes',
    ],
    preview: 'requirements',
  },
  {
    id: 'requirements',
    icon: FileText,
    eyebrow: 'Requirements management',
    title: 'A shared definition of what matters.',
    description:
      'Keep the product goal connected to the requirements, user stories, and acceptance criteria that explain it. Give reviewers enough context to challenge assumptions before implementation begins.',
    points: [
      'Functional and non-functional requirements',
      'User stories with acceptance criteria',
      'A traceable path from idea to planned work',
    ],
    preview: 'requirements',
  },
  {
    id: 'backlog',
    icon: Layers3,
    eyebrow: 'Agile backlog management',
    title: 'Turn a growing list into a clear next step.',
    description:
      'Organize epics, stories, and tasks around the product outcomes they support. Suggested task breakdowns help teams discuss scope, dependencies, and priorities before work reaches a sprint.',
    points: [
      'Epics, stories, and implementation tasks',
      'Priorities, estimates, and ownership',
      'AI-drafted task breakdowns for team review',
    ],
    preview: 'backlog',
  },
  {
    id: 'sprint-planning',
    icon: Target,
    eyebrow: 'Sprint planning',
    title: 'Commit to a sprint with context.',
    description:
      'Build a sprint plan around the team’s capacity and the product’s priorities. Recommendations are intended to support a planning conversation, with scope and dependencies visible to everyone.',
    points: [
      'Sprint goals and prioritized work',
      'Capacity-aware planning suggestions',
      'A clear view of planned versus completed work',
    ],
    preview: 'sprint',
  },
  {
    id: 'kanban',
    icon: FolderKanban,
    eyebrow: 'Kanban',
    title: 'See the work. Keep it moving.',
    description:
      'Follow work through a shared board that makes progress, ownership, and blockers easy to understand. Keep the whole team connected to what is happening without another status spreadsheet.',
    points: [
      'Clear workflow stages',
      'Visible ownership and work in progress',
      'A shared view of blocked and review-ready work',
    ],
    preview: 'kanban',
  },
  {
    id: 'knowledge-assistant',
    icon: MessageSquare,
    eyebrow: 'Project knowledge assistant',
    title: 'Bring the answer and its context together.',
    description:
      'A project knowledge assistant is designed to answer questions using your project documents. Grounded responses and supporting references help your team inspect the source rather than trust an unexplained answer.',
    points: [
      'Questions grounded in project documentation',
      'Supporting document references',
      'Project context close to planning decisions',
    ],
    preview: 'knowledge',
  },
  {
    id: 'risk-analysis',
    icon: CircleAlert,
    eyebrow: 'Risk analysis & retrospectives',
    title: 'Notice the friction. Learn from the sprint.',
    description:
      'Explore delivery risks before they become missed commitments. AI-assisted risk analysis and sprint retrospectives are designed to suggest actions, highlight uncertainty, and support a human-led improvement conversation.',
    points: [
      'Delivery-risk suggestions with explanations',
      'Potential blockers and dependencies',
      'Retrospective drafts and actionable follow-ups',
    ],
    preview: 'risk',
  },
  {
    id: 'analytics',
    icon: ChartNoAxesCombined,
    eyebrow: 'Analytics',
    title: 'A clearer picture of delivery.',
    description:
      'Use progress, workload, and sprint trends to ask better questions about delivery. The goal is useful project visibility—not a scorecard that replaces team judgment.',
    points: [
      'Sprint and project progress',
      'Workload and completion trends',
      'Signals for planning and continuous improvement',
    ],
    preview: 'analytics',
  },
]

export const faqs = [
  {
    question: 'How does the AI help with project planning?',
    answer:
      'The planned AI tools turn product ideas and project context into draft requirements, user stories, acceptance criteria, task breakdowns, and sprint suggestions. Connected AI generation is not enabled in the current frontend preview.',
  },
  {
    question: 'Does AI make changes to my project automatically?',
    answer:
      'Important AI recommendations are designed to remain suggestions or editable drafts. Users should review, edit, approve, or reject them before they change a project. AI supports your judgment; it does not replace it.',
  },
  {
    question: 'Does this support Agile and Kanban workflows?',
    answer:
      'The product direction combines epics, user stories, tasks, sprint planning, and Kanban boards. Teams will be able to use these building blocks around their preferred Agile practices. The current website shows illustrative previews of those workflows.',
  },
  {
    question: 'What happens to my project data?',
    answer:
      'The current preview does not upload project documents or save projects to a server. Theme and sidebar preferences stay in your browser. Connected storage and AI processing details must be disclosed before those services launch; see the draft Privacy Policy for the current scope.',
  },
  {
    question: 'Can I collaborate with my team?',
    answer:
      'Shared workspaces, project membership, ownership, and team planning are part of the product direction. Invitations, accounts, and team permissions are not yet enabled in this preview.',
  },
  {
    question: 'Is there a free plan, and what does pricing mean?',
    answer:
      'The Pricing page illustrates Free, Pro, and Team plan concepts. Prices and limits are examples, not an offer to purchase. Payments and subscriptions are not connected.',
  },
  {
    question: 'What can I try right now?',
    answer:
      'You can explore the public website, the workspace interface, light and dark themes, and the design-system gallery. You can also validate and preview a contact message locally. Account creation, project management, and connected AI features are coming in later releases.',
  },
]

export const benefitCards = [
  {
    icon: Sparkles,
    title: 'More focus for meaningful work',
    description: 'Reduce the time spent turning scattered context into a first planning draft.',
  },
  {
    icon: Users,
    title: 'A common language for the team',
    description: 'Keep product goals, requirements, and delivery conversations connected.',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'Visibility without the status chase',
    description: 'Make progress, blockers, and next steps easier to find in one place.',
  },
  {
    icon: ShieldCheck,
    title: 'Structure with human judgment',
    description: 'Use a consistent plan while keeping ownership of the important decisions.',
  },
]
