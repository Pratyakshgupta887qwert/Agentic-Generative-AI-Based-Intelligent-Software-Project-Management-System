import { useEffect, useState } from 'react'
import { ArrowUpRight, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '@/components/common/modal.jsx'
import { SearchBar } from '@/components/common/search-bar.jsx'
import { Button } from '@/components/ui/button.jsx'
import { searchableNavigation } from '@/constants/navigation.js'

export function NavigationSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    const handler = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
  const results = searchableNavigation.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <Button
        variant="ghost"
        className="h-9 gap-2 text-muted-foreground"
        aria-label="Search pages"
        onClick={() => {
          setQuery('')
          setOpen(true)
        }}
      >
        <Search className="size-4" />
        <span className="hidden lg:inline">Search pages</span>
        <kbd className="ml-8 hidden rounded border px-1.5 py-0.5 text-[10px] lg:inline">Ctrl K</kbd>
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Find your way"
        description="Jump to a page in the preview workspace."
      >
        <SearchBar
          value={query}
          onChange={setQuery}
          label="Search workspace pages"
          placeholder="Search pages…"
        />
        <ul className="space-y-1">
          {results.map(({ label, to, icon: Icon }) => (
            <li key={to}>
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-lg p-3 text-left text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => {
                  setOpen(false)
                  navigate(to)
                }}
              >
                <Icon className="size-4 text-muted-foreground" />
                <span className="flex-1">{label}</span>
                <ArrowUpRight className="size-3.5 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>
        {!results.length && (
          <p role="status" className="py-6 text-center text-sm text-muted-foreground">
            No matching pages.
          </p>
        )}
      </Modal>
    </>
  )
}
