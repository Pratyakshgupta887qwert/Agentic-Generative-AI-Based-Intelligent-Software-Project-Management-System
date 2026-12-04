import { cn } from '@/lib/utils.js'

export function Table({ className, ...props }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn('w-full text-left text-sm', className)} {...props} />
    </div>
  )
}
export function TableHeader(props) {
  return <thead className="bg-muted/50 text-muted-foreground" {...props} />
}
export function TableBody(props) {
  return <tbody className="[&_tr:last-child]:border-0" {...props} />
}
export function TableRow({ className, ...props }) {
  return <tr className={cn('border-b transition-colors hover:bg-muted/40', className)} {...props} />
}
export function TableHead({ className, ...props }) {
  return (
    <th
      scope="col"
      className={cn('h-11 whitespace-nowrap px-4 text-xs font-medium', className)}
      {...props}
    />
  )
}
export function TableCell({ className, ...props }) {
  return <td className={cn('px-4 py-3.5', className)} {...props} />
}
export function TableCaption(props) {
  return <caption className="p-3 text-left text-xs text-muted-foreground" {...props} />
}
