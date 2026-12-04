import * as Primitive from '@radix-ui/react-progress'
import { cn } from '@/lib/utils.js'

export function Progress({ value = 0, className, ...props }) {
  const safeValue = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0))
  return (
    <Primitive.Root
      value={safeValue}
      className={cn('relative h-2 w-full overflow-hidden rounded-full bg-muted', className)}
      {...props}
    >
      <Primitive.Indicator
        className="size-full rounded-full bg-primary transition-transform duration-300"
        style={{ transform: `translateX(-${100 - safeValue}%)` }}
      />
    </Primitive.Root>
  )
}
