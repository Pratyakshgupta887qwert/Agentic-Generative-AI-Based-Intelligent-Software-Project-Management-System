import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button.jsx'

export function CtaSection({
  title = 'Your next great product starts with a clearer plan.',
  description = 'Make room for better requirements, a more focused backlog, and a shared view of delivery.',
}) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 lg:px-10">
      <div className="grid-paper rounded-2xl border px-6 py-12 text-center sm:px-10 sm:py-16">
        <span className="mb-5 inline-flex size-11 items-center justify-center rounded-xl border bg-card text-primary shadow-xs">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
          {description}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/register">
              Create your account
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/app/dashboard">Try the interface preview</Link>
          </Button>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Registration is an interface preview. Account creation is coming soon.
        </p>
      </div>
    </section>
  )
}
