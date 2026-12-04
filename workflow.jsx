import { ArrowRight, Check } from 'lucide-react'
import { workflowSteps } from '@/constants/marketing.js'
import { MarketingSection } from '@/components/marketing/section.jsx'

export function WorkflowSection() {
  return (
    <MarketingSection
      id="how-it-works"
      eyebrow="How it works"
      title="From the first idea to the next delivery."
      description="One connected workflow, with your team in control at every step."
      centered
    >
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {workflowSteps.map(({ title, description }, index) => (
          <li key={title} className="relative rounded-xl border bg-card p-6">
            <div className="mb-6 flex items-center justify-between">
              <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-sm font-semibold text-primary">
                0{index + 1}
              </span>
              {index < 3 ? (
                <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
              ) : (
                <Check className="size-4 text-success" aria-hidden="true" />
              )}
            </div>
            <h3 className="text-base font-semibold leading-6">{title}</h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-center text-xs text-muted-foreground">
        A preview of the planned workflow. Connected project and AI tools are in development.
      </p>
    </MarketingSection>
  )
}
