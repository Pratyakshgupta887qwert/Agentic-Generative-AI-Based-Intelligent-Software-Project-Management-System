import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'

export function Pagination({ page, pageCount, onPageChange }) {
  const count = Math.max(1, pageCount)
  const current = Math.min(count, Math.max(1, page))
  const start = Math.max(1, Math.min(current - 2, count - 4))
  const pages = Array.from({ length: Math.min(count, 5) }, (_, index) => start + index)
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
      <Button
        size="icon"
        variant="ghost"
        aria-label="Previous page"
        disabled={current === 1}
        onClick={() => onPageChange(current - 1)}
      >
        <ChevronLeft />
      </Button>
      {pages.map((number) => (
        <Button
          key={number}
          size="icon"
          variant={current === number ? 'secondary' : 'ghost'}
          aria-label={`Page ${number}`}
          aria-current={current === number ? 'page' : undefined}
          onClick={() => onPageChange(number)}
        >
          {number}
        </Button>
      ))}
      <Button
        size="icon"
        variant="ghost"
        aria-label="Next page"
        disabled={current === count}
        onClick={() => onPageChange(current + 1)}
      >
        <ChevronRight />
      </Button>
    </nav>
  )
}
