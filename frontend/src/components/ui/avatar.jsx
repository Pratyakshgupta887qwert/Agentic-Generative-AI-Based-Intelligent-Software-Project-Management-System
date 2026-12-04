import * as Primitive from '@radix-ui/react-avatar'
import { cn } from '@/lib/utils.js'

export function Avatar({ name = 'Preview visitor', src, className }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?'
  return (
    <Primitive.Root
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-xs font-semibold text-secondary-foreground',
        className,
      )}
    >
      {src && <Primitive.Image src={src} alt={name} className="size-full object-cover" />}
      <Primitive.Fallback aria-label={name} className="flex size-full items-center justify-center">
        {initials}
      </Primitive.Fallback>
    </Primitive.Root>
  )
}
