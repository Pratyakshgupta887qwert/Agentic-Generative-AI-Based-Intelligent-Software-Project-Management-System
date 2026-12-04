import * as Primitive from '@radix-ui/react-alert-dialog'
import { cn } from '@/lib/utils.js'

export const AlertDialog = Primitive.Root
export const AlertDialogTrigger = Primitive.Trigger
export const AlertDialogAction = Primitive.Action
export const AlertDialogCancel = Primitive.Cancel
export function AlertDialogContent({ className, ...props }) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs" />
      <Primitive.Content
        className={cn(
          'fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-card p-6 shadow-xl outline-none',
          className,
        )}
        {...props}
      />
    </Primitive.Portal>
  )
}
export function AlertDialogTitle({ className, ...props }) {
  return <Primitive.Title className={cn('text-lg font-semibold', className)} {...props} />
}
export function AlertDialogDescription({ className, ...props }) {
  return (
    <Primitive.Description
      className={cn('mt-2 text-sm leading-6 text-muted-foreground', className)}
      {...props}
    />
  )
}
