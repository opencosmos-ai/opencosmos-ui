"use client"

import * as React from "react"
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  RowData,
  SortingState,
  useReactTable,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableDetailsRow,
  TableDetailsToggle,
  TableHead,
  TableHeader,
  TableRow,
  TableSortHead,
} from "./Table"
import { Pager } from "../navigation/Pagination"
import { cn } from "../../lib/utils"

declare module "@tanstack/react-table" {
  // The names have to match TanStack's own
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Figures line up on the right. */
    align?: "left" | "right"
    /** Explains the column, on hover and on focus of its header. */
    hint?: React.ReactNode
    /** Goes on every cell of the column, its header included. */
    className?: string
  }
}

/** A column of a `DataTable`: TanStack's own definition, so an app doesn't have to depend on it for the type. */
export type DataTableColumn<TData, TValue = unknown> = ColumnDef<TData, TValue>

export interface DataTableProps<TData, TValue> {
  /**
   * TanStack column definitions. A column with a text `header` and an accessor sorts when its header is clicked: text
   * from A first, figures from the largest. Turn it off with `enableSorting: false`. A row whose value is `undefined`
   * sorts last in either direction. `meta` takes `align`, `hint`, and `className`.
   */
  columns: DataTableColumn<TData, TValue>[]
  data: TData[]
  /** What the table holds, for screen readers: "Payments". */
  label?: string
  /** Rows to a page, or false for all of them. A table that fits on one page has no pager. */
  pageSize?: number | false
  /** How the table is sorted at first, such as `[{ id: "date", desc: true }]`. Rows that tie keep the order of `data`. */
  initialSorting?: SortingState
  /** A row's own id, so that it stays open when the data is refreshed. */
  getRowId?: (row: TData, index: number) => string
  /** What a row opens to. Without it, rows don't open. */
  renderDetails?: (row: TData) => React.ReactNode
  /** What a row is about, for screen readers: "Show details for November 20". */
  getDetailsName?: (row: TData) => string
  /** What to show when there are no rows. */
  empty?: React.ReactNode
  /** Turn off inside a card, which has an edge of its own. */
  bordered?: boolean
  className?: string
}

const TOGGLE_CELL =
  "@max-2xl:sticky @max-2xl:right-0 @max-2xl:z-[1] @max-2xl:bg-[var(--data-table-surface,var(--color-card))]"

/**
 * A table that sorts, pages, and opens its rows, assembled from `TableSortHead`, `TableDetailsToggle`, `TableDetailsRow`,
 * and `Pager`. Each works in a plain `Table` too, for a table this one doesn't fit.
 *
 * Where the table is narrow and scrolls sideways, the button that opens a row stays at its edge. It's drawn over the cells
 * that pass under it, so on a surface other than a card, set `--data-table-surface` to that surface's color.
 */
export function DataTable<TData, TValue>({
  columns,
  data,
  label,
  pageSize: rowsToAPage = 10,
  initialSorting = [],
  getRowId,
  renderDetails,
  getDetailsName,
  empty = "No results.",
  bordered = true,
  className,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>(initialSorting)
  const [pageAsked, setPageAsked] = React.useState(0)
  const [open, setOpen] = React.useState<Record<string, boolean>>({})
  const frame = React.useRef<HTMLDivElement>(null)
  const baseId = React.useId()

  const pageSize = rowsToAPage || Math.max(1, data.length)
  // Fewer rows can arrive than there were, so the page asked for may be gone.
  const pageIndex = Math.min(pageAsked, Math.max(0, Math.ceil(data.length / pageSize) - 1))

  const table = useReactTable({
    data,
    columns,
    getRowId,
    defaultColumn: { sortUndefined: "last" },
    state: { sorting, pagination: { pageIndex, pageSize } },
    onSortingChange: (updater) => {
      setSorting(updater)
      setPageAsked(0)
    },
    onPaginationChange: (updater) =>
      setPageAsked((typeof updater === "function" ? updater({ pageIndex, pageSize }) : updater).pageIndex),
    // A header goes between its two directions. New data leaves the reader on the page they were on.
    enableSortingRemoval: false,
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const showPage = (page: number) => {
    setPageAsked(page - 1)
    // When the table's top has scrolled out of view, as on a phone, the next page starts from its top.
    const element = frame.current
    if (element && element.getBoundingClientRect().top < (parseFloat(getComputedStyle(element).scrollMarginTop) || 0)) {
      element.scrollIntoView({ block: "start" })
    }
  }

  const rows = table.getRowModel().rows
  const columnCount = table.getVisibleLeafColumns().length + (renderDetails ? 1 : 0)

  return (
    <div className={cn("space-y-4", className)}>
      {/* Details are as wide as this box, not as wide as a table that scrolls inside it */}
      <div ref={frame} data-slot="table-frame" className={cn(bordered && "rounded-md border", renderDetails && "@container")}>
        <Table aria-label={label}>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const { column } = header
                  const { align, hint, className: cellClass } = column.columnDef.meta ?? {}
                  const content = header.isPlaceholder ? null : flexRender(column.columnDef.header, header.getContext())
                  if (!header.isPlaceholder && typeof column.columnDef.header === "string" && column.getCanSort()) {
                    return (
                      <TableSortHead
                        key={header.id}
                        sorted={column.getIsSorted()}
                        onSort={() => column.toggleSorting()}
                        hint={hint}
                        align={align}
                        className={cellClass}
                      >
                        {content}
                      </TableSortHead>
                    )
                  }
                  return (
                    <TableHead key={header.id} colSpan={header.colSpan} className={cn(align === "right" && "text-right", cellClass)}>
                      {content}
                    </TableHead>
                  )
                })}
                {renderDetails && (
                  <TableHead data-slot="details-toggle" className={cn("w-12", TOGGLE_CELL)}>
                    <span className="sr-only">Details</span>
                  </TableHead>
                )}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map((row) => {
                const isOpen = Boolean(renderDetails && open[row.id])
                const detailsId = `${baseId}-details-${row.id}`
                return (
                  <React.Fragment key={row.id}>
                    <TableRow data-state={isOpen || row.getIsSelected() ? "selected" : undefined}>
                      {row.getVisibleCells().map((cell) => {
                        const { align, className: cellClass } = cell.column.columnDef.meta ?? {}
                        return (
                          <TableCell key={cell.id} className={cn(align === "right" && "text-right tabular-nums", cellClass)}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        )
                      })}
                      {renderDetails && (
                        <TableCell data-slot="details-toggle" className={cn("text-right", TOGGLE_CELL)}>
                          <TableDetailsToggle
                            open={isOpen}
                            controls={detailsId}
                            name={getDetailsName?.(row.original)}
                            onClick={() => setOpen((was) => ({ ...was, [row.id]: !was[row.id] }))}
                          />
                        </TableCell>
                      )}
                    </TableRow>
                    {isOpen && renderDetails && (
                      <TableDetailsRow id={detailsId} colSpan={columnCount}>
                        <div data-slot="details" className="sticky left-0 w-[100cqw] max-w-full p-4">{renderDetails(row.original)}</div>
                      </TableDetailsRow>
                    )}
                  </React.Fragment>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-24 text-center">{empty}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <Pager label={label ?? "Table"} page={pageIndex + 1} pageSize={pageSize} total={data.length} onPageChange={showPage} />
    </div>
  )
}
