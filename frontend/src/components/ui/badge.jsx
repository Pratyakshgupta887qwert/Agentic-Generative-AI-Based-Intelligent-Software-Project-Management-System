import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils.js'

const variants = cva(
  'inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium',
  {
    variants: {
      variant: {
        default: 'bg-secondary text-secondary-foreground',
        neutral: 'bg-muted text-muted-foreground',
        success: 'bg-success/10 text-success',
        warning: 'bg-warning/10 text-warning',
        destructive: 'bg-destructive/10 text-destructive',
        outline: 'border text-muted-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)
export function Badge({ className, variant, ...props }) {
  return <span className={cn(variants({ variant }), className)} {...props} />
}
