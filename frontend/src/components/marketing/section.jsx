import { cn } from '@/lib/utils.js'

export function MarketingSection({
  id,
  eyebrow,
  title,
  description,
  children,
  className,
  centered = false,
}) {
  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      className={cn(
        'mx-auto max-w-7xl px-5 py-14 outline-none sm:px-8 sm:py-18 lg:px-10',
        className,
      )}
    >
      {title && (
        <div className={cn('mb-9 max-w-2xl', centered && 'mx-auto text-center')}>
          {eyebrow && (
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.17em] text-primary">
              {eyebrow}
            </p>
          )}
          <h2 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {title}
          </h2>
          {description && (
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </section>
  )
}
