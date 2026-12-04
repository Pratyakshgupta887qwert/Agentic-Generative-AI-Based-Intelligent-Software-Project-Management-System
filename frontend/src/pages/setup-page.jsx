import { useQueryClient } from '@tanstack/react-query'
import {
  ArrowRight,
  Braces,
  Check,
  ExternalLink,
  Layers3,
  RefreshCw,
  Server,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button.jsx'
import { ServiceStatus } from '@/components/service-status.jsx'
import { environment } from '@/lib/env.js'

export function SetupPage() {
  const queryClient = useQueryClient()
  const apiUrl = environment.success ? environment.data.VITE_API_BASE_URL.replace(/\/$/, '') : null

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-background p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link
            to="/"
            className="flex items-center gap-3"
            aria-label="AI Product and Agile Development Manager home"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Layers3 className="size-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold leading-snug">
              AI Product & Agile
              <br className="sm:hidden" /> Development Manager
            </span>
          </Link>
          <span className="rounded-full border px-3 py-1.5 text-xs font-medium text-muted-foreground">
            Development environment
          </span>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-5 pb-12 pt-12 sm:px-8 sm:pt-16">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs font-medium">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
          Milestone 01 <span className="text-muted-foreground">/</span> Project foundation
        </div>
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Your workspace
              <br />
              starts here.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
              The foundation for turning product ideas into thoughtful plans.
              <br className="hidden sm:block" />
              Your local applications, connected in one place.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => void queryClient.invalidateQueries({ queryKey: ['health'] })}
          >
            <RefreshCw aria-hidden="true" /> Refresh status
          </Button>
        </div>
        {!environment.success && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
          >
            Set VITE_API_BASE_URL in frontend/.env and restart Vite to connect to the API.
          </div>
        )}
        <section aria-labelledby="services-heading">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="services-heading" className="text-sm font-semibold">
              Local services
            </h2>
            <p className="text-xs text-muted-foreground">
              Health status refreshes every 15 seconds
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <ServiceStatus name="Frontend" technology="React · JavaScript · Vite" icon={Braces} />
            <ServiceStatus
              name="Application API"
              technology="ASP.NET Core · C#"
              icon={Server}
              path="/api/health"
              href={apiUrl ? apiUrl + '/swagger' : undefined}
            />
            <ServiceStatus
              name="AI service"
              technology="Python · FastAPI"
              icon={Sparkles}
              path="/api/health/ai-service"
            />
          </div>
        </section>
        <section
          aria-labelledby="foundation-heading"
          className="mt-10 grid gap-8 rounded-2xl border bg-card p-6 sm:p-8 md:grid-cols-2"
        >
          <div>
            <span className="mb-3 inline-flex size-8 items-center justify-center rounded-lg bg-accent text-primary">
              <Check className="size-4" aria-hidden="true" />
            </span>
            <h2 id="foundation-heading" className="text-lg font-semibold tracking-tight">
              A place to build from.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              This temporary setup page verifies the application foundation. Project management and
              AI capabilities will arrive in later milestones.
            </p>
          </div>
          <div className="space-y-4">
            {[
              'Separate frontend, application API, and AI service',
              'Validated configuration and reusable UI components',
              'Neon PostgreSQL connection prepared',
            ].map((item) => (
              <div key={item} className="flex items-start gap-3 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{item}</span>
              </div>
            ))}
            <p className="border-t pt-4 text-xs leading-5 text-muted-foreground">
              Database readiness is separate from service liveness. Add your Neon credentials to
              verify a database connection.
            </p>
          </div>
        </section>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <Braces className="size-3.5" aria-hidden="true" /> Frontend{' '}
            <ArrowRight className="size-3" aria-hidden="true" /> Application API{' '}
            <ArrowRight className="size-3" aria-hidden="true" /> AI service
          </span>
          {apiUrl && (
            <a
              href={apiUrl + '/openapi/v1.json'}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-foreground"
            >
              View API contract <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </main>
      <footer className="mx-auto max-w-6xl border-t px-5 py-6 text-xs text-muted-foreground sm:px-8">
        Agentic Generative AI-Based Intelligent Software Project Management System
      </footer>
    </div>
  )
}
