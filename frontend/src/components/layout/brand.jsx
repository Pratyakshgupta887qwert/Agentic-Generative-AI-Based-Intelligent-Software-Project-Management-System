import { Link } from 'react-router-dom'
import mark from '@/assets/brand-mark.svg'
import { cn } from '@/lib/utils.js'

export function Brand({ compact = false, fullName = false, to = '/', className }) {
  return (
    <Link
      to={to}
      aria-label="AI Product & Agile Development Manager home"
      className={cn('inline-flex shrink-0 items-center gap-2.5', className)}
    >
      <img src={mark} alt="" className="size-8 shrink-0" />
      {!compact && (
        <span className="text-sm font-semibold tracking-tight">
          {fullName ? (
            <>
              <span className="block text-xs">AI Product & Agile</span>
              <span className="mt-0.5 block text-[10px] font-normal text-muted-foreground">
                Development Manager
              </span>
            </>
          ) : (
            <>
              Product <span className="text-muted-foreground">&</span> Agile
            </>
          )}
        </span>
      )}
    </Link>
  )
}
