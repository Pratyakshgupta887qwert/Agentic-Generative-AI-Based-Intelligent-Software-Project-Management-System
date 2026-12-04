import { useMemo, useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table.jsx'
import { Pagination } from '@/components/ui/pagination.jsx'
import { SearchBar } from '@/components/common/search-bar.jsx'
import { EmptyState } from '@/components/common/states.jsx'

export function DataTable({
  data,
  columns,
  label,
  rowKey = 'id',
  pageSize = 5,
  searchPlaceholder = 'Search items…',
}) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const filtered = useMemo(
    () =>
      data.filter((row) =>
        columns.some((column) =>
          String(row[column.accessorKey] ?? '')
            .toLowerCase()
            .includes(query.toLowerCase().trim()),
        ),
      ),
    [data, columns, query],
  )
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  return (
    <div className="space-y-4">
      <SearchBar
        className="max-w-xs"
        label={`Search ${label.toLowerCase()}`}
        placeholder={searchPlaceholder}
        value={query}
        onChange={(value) => {
          setQuery(value)
          setPage(1)
        }}
      />
      <div className="overflow-hidden rounded-xl border">
        <Table aria-label={label}>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.accessorKey}>{column.header}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row[rowKey]}>
                {columns.map((column) => (
                  <TableCell key={column.accessorKey}>
                    {column.cell ? column.cell(row) : row[column.accessorKey]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!rows.length && (
          <EmptyState
            className="rounded-none border-0 py-8"
            title="No matches found"
            description="Try a different search."
          />
        )}
      </div>
      <div className="flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          {filtered.length
            ? `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filtered.length)}`
            : '0'}{' '}
          of {filtered.length} items
        </p>
        <Pagination page={currentPage} pageCount={pageCount} onPageChange={setPage} />
      </div>
    </div>
  )
}
