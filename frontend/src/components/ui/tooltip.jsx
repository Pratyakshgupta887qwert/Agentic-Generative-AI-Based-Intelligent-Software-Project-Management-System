import * as Primitive from '@radix-ui/react-tooltip'
import { cn } from '@/lib/utils.js'

export const TooltipProvider = Primitive.Provider
export function Tooltip({ content, children, side = 'top', className }) {
  return (
    <Primitive.Root>
      <Primitive.Trigger asChild>{children}</Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          side={side}
          sideOffset={6}
          className={cn(
            'z-60 max-w-xs rounded-md bg-foreground px-3 py-1.5 text-xs text-background shadow-md animate-in fade-in-0',
            className,
          )}
        >
          {content}
          <Primitive.Arrow className="fill-foreground" />
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
