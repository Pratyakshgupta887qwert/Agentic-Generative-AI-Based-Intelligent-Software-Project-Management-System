import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input.jsx'
import { cn } from '@/lib/utils.js'

export function SearchBar({
  value,
  onChange,
  label = 'Search',
  placeholder = 'Search…',
  className,
  ...props
}) {
  return (
    <div className={cn('relative min-w-0', className)}>
      <Search
        className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="pl-9 pr-9"
        {...props}
      />
      {value && (
        <button
          type="button"
          className="absolute right-2 top-2 rounded-md p-1 text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
