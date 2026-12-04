import { cn } from '@/lib/utils.js'

export function PageContainer({ className, children, ...props }) {
  return (
    <div
      className={cn('mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10', className)}
      {...props}
    >
      {children}
    </div>
  )
}
export function PageHeader({ eyebrow, title, description, actions, children }) {
  return (
    <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {description && (
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
        )}
        {children}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  )
}
export function Section({ title, description, actions, children, className, id }) {
  return (
    <section id={id} className={cn('space-y-5', className)} aria-label={title}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight">{title}</h2>
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}
