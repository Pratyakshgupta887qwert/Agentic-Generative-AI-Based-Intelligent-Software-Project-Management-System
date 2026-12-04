import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { faqs } from '@/constants/marketing.js'
import { MarketingSection } from '@/components/marketing/section.jsx'

export function FaqSection() {
  return (
    <MarketingSection
      id="faq"
      eyebrow="A little more context"
      title="Good questions. Clear answers."
      description="What the product is designed to do, and what you can explore in the current preview."
      centered
    >
      <div className="mx-auto max-w-3xl divide-y rounded-2xl border bg-card px-5 sm:px-7">
        {faqs.map(({ question, answer }) => (
          <details key={question} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 rounded text-left text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              {question}
              <Plus
                className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-45"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-4 pr-6 text-sm leading-7 text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Still curious?{' '}
        <Link to="/contact" className="font-medium text-primary">
          Explore the contact form
        </Link>{' '}
        or read our{' '}
        <Link to="/docs" className="font-medium text-primary">
          product guide
        </Link>
        .
      </p>
    </MarketingSection>
  )
}
