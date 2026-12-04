import { ArrowRight, Check, Layers3, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { CtaSection } from '@/components/marketing/cta-section.jsx'
import { FaqSection } from '@/components/marketing/faq.jsx'
import { MarketingSection } from '@/components/marketing/section.jsx'
import { ProductPreview } from '@/components/marketing/product-preview.jsx'
import { WorkflowSection } from '@/components/marketing/workflow.jsx'
import {
  benefitCards,
  challenges,
  featureHighlights,
  productDescription,
} from '@/constants/marketing.js'

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden px-5 pb-12 pt-14 sm:px-8 sm:pt-20">
        <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-96 w-[min(100%,900px)] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
        <div className="mx-auto max-w-5xl text-center">
          <Badge variant="outline" className="mb-6 rounded-full bg-card px-3 py-1.5">
            <Sparkles className="size-3 text-primary" />A clearer way to build · Product preview
          </Badge>
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-[68px]">
            <span className="block">Plan Smarter. Build Faster.</span>{' '}
            <span className="block text-primary">Deliver Better.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-muted-foreground">
            {productDescription}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/register">
                Start Building
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/features">Explore Features</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Explore the vision. Try the interface. Stay in control of the plan.
          </p>
        </div>
        <ProductPreview className="mx-auto mt-12 max-w-5xl" />
      </section>
      <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-8 gap-y-3 border-b px-5 pb-10 text-xs text-muted-foreground">
        {[
          'Product context, connected',
          'Agile planning, structured',
          'AI suggestions, human decisions',
        ].map((item) => (
          <span key={item} className="inline-flex items-center gap-2">
            <Check className="size-3.5 text-primary" />
            {item}
          </span>
        ))}
      </div>
      <MarketingSection
        id="the-problem"
        eyebrow="The work around the work"
        title="Good ideas get lost in the gaps."
        description="Software teams rarely struggle because they lack ideas. They struggle when the context, priorities, and plan stop connecting."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {challenges.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="p-6 shadow-none">
              <Icon className="mb-5 size-5 text-muted-foreground" aria-hidden="true" />
              <h3 className="text-sm font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
            </Card>
          ))}
        </div>
      </MarketingSection>
      <div className="border-y bg-secondary/20">
        <MarketingSection
          id="the-solution"
          eyebrow="One connected picture"
          title="Bring the idea, the plan, and the team together."
          description="A platform designed to carry your context from the first product brief to the next sprint retrospective."
        >
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Layers3,
                title: 'Give the context a home',
                text: 'Keep requirements, project documents, and product decisions connected to the work they explain.',
              },
              {
                icon: Sparkles,
                title: 'Build a better first draft',
                text: 'Use AI suggestions to structure requirements, stories, and task breakdowns, then refine them with your team.',
              },
              {
                icon: ShieldCheck,
                title: 'Keep people in control',
                text: 'Review the draft, agree on a realistic sprint, and use delivery signals to make the next decision.',
              },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-xl border bg-card p-6">
                <span className="mb-6 flex size-10 items-center justify-center rounded-xl bg-secondary">
                  <Icon className="size-5 text-primary" />
                </span>
                <h3 className="text-base font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </MarketingSection>
      </div>
      <MarketingSection
        id="features"
        eyebrow="From planning to learning"
        title="A toolkit for the whole delivery conversation."
        description="Nine connected capabilities in the product direction, built around your team's judgment."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featureHighlights.map(({ icon: Icon, title, description, to }) => (
            <Link
              key={title}
              to={to}
              className="group rounded-xl border bg-card p-6 transition-colors hover:border-primary/40"
            >
              <div className="mb-6 flex items-center justify-between">
                <Icon className="size-5 text-primary" />
                <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </div>
              <h3 className="text-sm font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
            </Link>
          ))}
        </div>
      </MarketingSection>
      <WorkflowSection />
      <div className="border-y bg-muted/25">
        <MarketingSection
          id="product-preview"
          eyebrow="Take a closer look"
          title="A shared workspace, from every angle."
          description="Explore sample planning, delivery, and knowledge views using the same interface building blocks."
          centered
        >
          <Tabs defaultValue="planning">
            <div className="mb-7 text-center">
              <TabsList aria-label="Product tour views">
                <TabsTrigger value="planning">Planning</TabsTrigger>
                <TabsTrigger value="delivery">Delivery</TabsTrigger>
                <TabsTrigger value="knowledge">Knowledge</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="planning" className="mx-auto max-w-3xl">
              <ProductPreview variant="requirements" />
            </TabsContent>
            <TabsContent value="delivery" className="mx-auto max-w-4xl">
              <ProductPreview variant="kanban" />
            </TabsContent>
            <TabsContent value="knowledge" className="mx-auto max-w-3xl">
              <ProductPreview variant="knowledge" />
            </TabsContent>
          </Tabs>
        </MarketingSection>
      </div>
      <MarketingSection
        id="benefits"
        eyebrow="A little less friction"
        title="Make room for better work."
        description="The aim is a more productive, collaborative, and visible way to plan—not another layer of busywork."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {benefitCards.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex gap-4 rounded-xl border bg-card p-6">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary">
                <Icon className="size-5 text-primary" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </MarketingSection>
      <FaqSection />
      <CtaSection />
    </>
  )
}
