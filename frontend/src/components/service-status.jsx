import { useQuery } from '@tanstack/react-query'
import { AlertCircle, ArrowUpRight, Check, LoaderCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { getHealth } from '@/lib/api.js'
import { cn } from '@/lib/utils.js'

export function ServiceStatus({ name, technology, icon: Icon, path, href }) {
  const health = useQuery({
    queryKey: ['health', path],
    queryFn: ({ signal }) => getHealth(path, signal),
    enabled: Boolean(path),
    refetchInterval: 15000,
    retry: false,
  })
  const pending = Boolean(path) && health.isPending
  const unavailable = Boolean(path) && health.isError
  const running = !pending && !unavailable

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="mb-4 flex items-start justify-between gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl border bg-background text-foreground">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <span
            role="status"
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
              pending && 'bg-muted text-muted-foreground',
              unavailable && 'bg-amber-50 text-amber-800',
              running && 'bg-emerald-50 text-emerald-800',
            )}
          >
            {pending ? (
              <LoaderCircle className="size-3 animate-spin" aria-hidden="true" />
            ) : unavailable ? (
              <AlertCircle className="size-3" aria-hidden="true" />
            ) : (
              <Check className="size-3" aria-hidden="true" />
            )}
            {pending ? 'Checking' : unavailable ? 'Unavailable' : 'Running'}
          </span>
        </div>
        <CardTitle>{name}</CardTitle>
        <p className="text-sm text-muted-foreground">{technology}</p>
      </CardHeader>
      <CardContent className="mt-auto flex flex-col gap-5">
        <p className="min-h-10 text-sm leading-relaxed text-muted-foreground">
          {pending
            ? 'Checking the connection…'
            : unavailable
              ? health.error.message
              : path
                ? 'Connected. Health checks are responding.'
                : 'The React application is running in your browser.'}
        </p>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium hover:underline"
          >
            Open documentation <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        )}
        {!href && <span className="text-xs text-muted-foreground">Local development · Vite</span>}
      </CardContent>
    </Card>
  )
}
