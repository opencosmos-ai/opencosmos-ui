import * as React from "react"
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react"

import { cn } from "../../lib/utils"
import { Button, ButtonProps, buttonVariants } from "../actions/Button"

const Pagination = ({ className, ...props }: React.ComponentProps<"nav">) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn("mx-auto flex w-full justify-center", className)}
    {...props}
  />
)
Pagination.displayName = "Pagination"

const PaginationContent = (
  {
    ref,
    className,
    ...props
  }: React.ComponentProps<"ul"> & {
    ref?: React.Ref<HTMLUListElement>;
  }
) => (<ul
  ref={ref}
  className={cn("flex flex-row items-center gap-1", className)}
  {...props}
/>)

const PaginationItem = (
  {
    ref,
    className,
    ...props
  }: React.ComponentProps<"li"> & {
    ref?: React.Ref<HTMLLIElement>;
  }
) => (<li ref={ref} className={cn("", className)} {...props} />)

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<ButtonProps, "size"> &
  React.ComponentProps<"a">

const PaginationLink = ({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) => (
  <a
    aria-current={isActive ? "page" : undefined}
    className={cn(
      buttonVariants({
        variant: isActive ? "outline" : "ghost",
        size,
      }),
      className
    )}
    {...props}
  />
)
PaginationLink.displayName = "PaginationLink"

const PaginationPrevious = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to previous page"
    size="default"
    className={cn("gap-1 pl-2.5", className)}
    {...props}
  >
    <ChevronLeft className="h-4 w-4" />
    <span>Previous</span>
  </PaginationLink>
)
PaginationPrevious.displayName = "PaginationPrevious"

const PaginationNext = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to next page"
    size="default"
    className={cn("gap-1 pr-2.5", className)}
    {...props}
  >
    <span>Next</span>
    <ChevronRight className="h-4 w-4" />
  </PaginationLink>
)
PaginationNext.displayName = "PaginationNext"

const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<"span">) => (
  <span
    aria-hidden
    className={cn("flex h-9 w-9 items-center justify-center", className)}
    {...props}
  >
    <MoreHorizontal className="h-4 w-4" />
    <span className="sr-only">More pages</span>
  </span>
)
PaginationEllipsis.displayName = "PaginationEllipsis"

/**
 * The page numbers to show: the first, the last, and the current one with its neighbors, with a gap (null) where numbers
 * are left out. A gap never stands for a single page, since the number takes no more room than the dots.
 */
export function getPageNumbers(page: number, count: number): (number | null)[] {
  const near = new Set([1, count, page - 1, page, page + 1].filter((n) => n >= 1 && n <= count))
  const shown = Array.from({ length: count }, (_, i) => i + 1).filter((n) => near.has(n) || (near.has(n - 1) && near.has(n + 1)))
  return shown.flatMap((n, i) => (i > 0 && n - shown[i - 1] > 1 ? [null, n] : [n]))
}

export interface PagerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** What it pages through, for screen readers: "Payments". */
  label: string
  /** The current page, from 1. */
  page: number
  pageSize: number
  /** How many items there are in all. */
  total: number
  onPageChange: (page: number) => void
}

/**
 * Pages through a list that's already on the page: how far along you are, the page numbers, and arrows. `Pagination`'s
 * own parts are links, for pages that have an address. Nothing is drawn when everything fits on one page.
 */
const Pager = ({ label, page, pageSize, total, onPageChange, className, ...props }: PagerProps) => {
  const count = Math.ceil(total / pageSize)
  if (count <= 1) return null

  // An arrow with nowhere to go stays focusable, so the focus isn't lost on reaching either end.
  const arrow = (name: string, to: number, icon: React.ReactNode) => {
    const atEnd = to < 1 || to > count
    return (
      <PaginationItem>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={name}
          aria-disabled={atEnd}
          className={cn(atEnd && "cursor-default opacity-40 hover:border-transparent hover:text-inherit")}
          onClick={() => { if (!atEnd) onPageChange(to) }}
        >
          {icon}
        </Button>
      </PaginationItem>
    )
  }

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm", className)} {...props}>
      <p role="status" className="tabular-nums text-muted-foreground">
        {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}
      </p>
      <Pagination aria-label={`${label}, pages`} className="mx-0 w-auto">
        <PaginationContent>
          {arrow("Previous page", page - 1, <ChevronLeft aria-hidden="true" className="h-4 w-4" />)}
          {getPageNumbers(page, count).map((n, i) => (
            // Seven numbers are wider than a phone, so it shows the current one between the arrows
            <PaginationItem key={n ?? `dots-${i}`} className={cn(n !== page && "max-sm:hidden")}>
              {n === null ? <PaginationEllipsis /> : (
                <Button
                  type="button"
                  variant={n === page ? "outline" : "ghost"}
                  size="icon"
                  aria-label={`Page ${n}`}
                  aria-current={n === page ? "page" : undefined}
                  className="tabular-nums"
                  onClick={() => onPageChange(n)}
                >
                  {n}
                </Button>
              )}
            </PaginationItem>
          ))}
          {arrow("Next page", page + 1, <ChevronRight aria-hidden="true" className="h-4 w-4" />)}
        </PaginationContent>
      </Pagination>
    </div>
  )
}
Pager.displayName = "Pager"

export {
  Pager,
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
}
