import * as Primitive from '@radix-ui/react-tabs'
import { cn } from '@/lib/utils.js'

export const Tabs = Primitive.Root
export function TabsList({ className, ...props }) {
  return (
    <Primitive.List
      className={cn(
        'inline-flex max-w-full gap-1 overflow-x-auto rounded-lg bg-muted p-1 text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}
export function TabsTrigger({ className, ...props }) {
  return (
    <Primitive.Trigger
      className={cn(
        'shrink-0 rounded-md px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs',
        className,
      )}
      {...props}
    />
  )
}
export function TabsContent({ className, ...props }) {
  return (
    <Primitive.Content
      className={cn('mt-6 outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
      {...props}
    />
  )
}
