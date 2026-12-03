import * as React from "react"
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronRight } from "lucide-react"

import { cn } from "../../lib/utils"
import { Button, type ButtonProps } from "../actions/Button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../overlays/Tooltip"

const Table = (
  {
    ref,
    className,
    ...props
  }: React.HTMLAttributes<HTMLTableElement> & {
    ref?: React.Ref<HTMLTableElement>;
  }
) => (<div className="relative w-full overflow-auto">
  <table
    ref={ref}
    className={cn("w-full caption-bottom text-sm", className)}
    {...props}
  />
</div>)

const TableHeader = (
  {
    ref,
    className,
    ...props
  }: React.HTMLAttributes<HTMLTableSectionElement> & {
    ref?: React.Ref<HTMLTableSectionElement>;
  }
) => (<thead ref={ref} className={cn("[&_tr]:border-b", className)} {...props} />)

const TableBody = (
  {
    ref,
    className,
    ...props
  }: React.HTMLAttributes<HTMLTableSectionElement> & {
    ref?: React.Ref<HTMLTableSectionElement>;
  }
) => (<tbody
  ref={ref}
  className={cn("[&_tr:last-child]:border-0", className)}
  {...props}
/>)

const TableFooter = (
  {
    ref,
    className,
    ...props
  }: React.HTMLAttributes<HTMLTableSectionElement> & {
    ref?: React.Ref<HTMLTableSectionElement>;
  }
) => (<tfoot
  ref={ref}
  className={cn(
    "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
    className
  )}
  {...props}
/>)

const TableRow = (
  {
    ref,
    className,
    ...props
  }: React.HTMLAttributes<HTMLTableRowElement> & {
    ref?: React.Ref<HTMLTableRowElement>;
  }
) => (<tr
  ref={ref}
  className={cn(
    "border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
    className
  )}
  {...props}
/>)

const TableHead = (
  {
    ref,
    className,
    ...props
  }: React.ThHTMLAttributes<HTMLTableCellElement> & {
    ref?: React.Ref<HTMLTableCellElement>;
  }
) => (<th
  ref={ref}
  className={cn(
    "h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0",
    className
  )}
  {...props}
/>)

export interface TableSortHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** The direction the table is sorted in by this column, or false when it's sorted by another. */
  sorted: "asc" | "desc" | false
  /** Called when the header is clicked. */
  onSort: () => void
  /** Explains the column, on hover and on focus. */
  hint?: React.ReactNode
  /** Figures line up on the right, with the arrow on their left. */
  align?: "left" | "right"
}

/** A column header that sorts. The arrow shows the direction, and `aria-sort` tells a screen reader. */
const TableSortHead = (
  {
    ref,
    className,
    sorted,
    onSort,
    hint,
    align = "left",
    children,
    ...props
  }: TableSortHeadProps & {
    ref?: React.Ref<HTMLTableCellElement>;
  }
) => {
  const Arrow = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown
  const button = (
    <button
      type="button"
      onClick={onSort}
      className={cn(
        "group -mx-1 inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-sm px-1 py-0.5 font-medium transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        align === "right" && "flex-row-reverse",
        sorted && "text-foreground"
      )}
    >
      {children}
      <Arrow aria-hidden="true" className={cn("h-3.5 w-3.5 shrink-0", !sorted && "opacity-40 group-hover:opacity-100")} />
    </button>
  )
  return (
    <TableHead
      ref={ref}
      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none"}
      className={cn(align === "right" && "text-right", className)}
      {...props}
    >
      {hint ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            {/* Below, where a header stuck to the top of the window can't cover it */}
            <TooltipContent side="bottom" className="max-w-72 whitespace-normal text-left font-normal leading-normal">{hint}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : button}
    </TableHead>
  )
}

const TableCell = (
  {
    ref,
    className,
    ...props
  }: React.TdHTMLAttributes<HTMLTableCellElement> & {
    ref?: React.Ref<HTMLTableCellElement>;
  }
) => (<td
  ref={ref}
  className={cn("p-4 align-middle [&:has([role=checkbox])]:pr-0", className)}
  {...props}
/>)

export interface TableDetailsToggleProps extends Omit<ButtonProps, "children" | "aria-expanded" | "aria-controls"> {
  open: boolean
  /** The `id` of the `TableDetailsRow` it opens. */
  controls: string
  /** What the row is about, for screen readers: "Show details for November 20". */
  name?: string
}

/** The button that opens a row. Put it in a cell of its own. */
const TableDetailsToggle = ({ open, controls, name, ...props }: TableDetailsToggleProps) => (
  <Button
    type="button"
    variant="ghost"
    size="icon"
    aria-expanded={open}
    aria-controls={controls}
    aria-label={`${open ? "Hide" : "Show"} details${name ? ` for ${name}` : ""}`}
    {...props}
  >
    {open ? <ChevronDown aria-hidden="true" className="h-4 w-4" /> : <ChevronRight aria-hidden="true" className="h-4 w-4" />}
  </Button>
)

/** What a row opens to: a row under it, the width of the table. Render it only while it's open. */
const TableDetailsRow = (
  {
    ref,
    className,
    colSpan,
    children,
    ...props
  }: React.HTMLAttributes<HTMLTableRowElement> & {
    ref?: React.Ref<HTMLTableRowElement>;
    /** How many columns the table has, the toggle's included. */
    colSpan: number;
  }
) => (<tr ref={ref} className={cn("border-b bg-muted/30", className)} {...props}>
  <td colSpan={colSpan} className="p-0 align-middle">{children}</td>
</tr>)

const TableCaption = (
  {
    ref,
    className,
    ...props
  }: React.HTMLAttributes<HTMLTableCaptionElement> & {
    ref?: React.Ref<HTMLTableCaptionElement>;
  }
) => (<caption
  ref={ref}
  className={cn("mt-4 text-sm text-muted-foreground", className)}
  {...props}
/>)

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableSortHead,
  TableRow,
  TableCell,
  TableDetailsToggle,
  TableDetailsRow,
  TableCaption,
}
