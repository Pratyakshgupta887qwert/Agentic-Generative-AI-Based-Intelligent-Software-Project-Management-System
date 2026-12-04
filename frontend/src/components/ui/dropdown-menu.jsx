import * as Primitive from '@radix-ui/react-dropdown-menu'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils.js'

export const DropdownMenu = Primitive.Root
export const DropdownMenuTrigger = Primitive.Trigger
export const DropdownMenuRadioGroup = Primitive.RadioGroup
export function DropdownMenuContent({ className, sideOffset = 6, ...props }) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        sideOffset={sideOffset}
        className={cn(
          'z-60 min-w-48 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95',
          className,
        )}
        {...props}
      />
    </Primitive.Portal>
  )
}
export function DropdownMenuItem({ className, ...props }) {
  return (
    <Primitive.Item
      className={cn(
        'flex cursor-pointer select-none items-center gap-2 rounded-md px-2.5 py-2 text-sm outline-none focus:bg-muted data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}
export function DropdownMenuLabel({ className, ...props }) {
  return (
    <Primitive.Label
      className={cn('px-2.5 py-2 text-xs font-medium text-muted-foreground', className)}
      {...props}
    />
  )
}
export function DropdownMenuSeparator({ className, ...props }) {
  return <Primitive.Separator className={cn('my-1 h-px bg-border', className)} {...props} />
}
export function DropdownMenuRadioItem({ className, children, ...props }) {
  return (
    <Primitive.RadioItem
      className={cn(
        'relative flex cursor-pointer items-center gap-2 rounded-md py-2 pl-8 pr-3 text-sm outline-none focus:bg-muted',
        className,
      )}
      {...props}
    >
      <Primitive.ItemIndicator className="absolute left-2.5">
        <Check className="size-3.5" />
      </Primitive.ItemIndicator>
      {children}
    </Primitive.RadioItem>
  )
}
