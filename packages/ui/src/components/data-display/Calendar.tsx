"use client"

import * as React from "react"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react"
import {
  DayPicker,
  type ChevronProps,
  type DayButtonProps,
} from "react-day-picker"

import { cn } from "../../lib/utils"
import { buttonVariants } from "../actions/Button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

/**
 * The day's button carries one `data-selection` value, so each look has a
 * single rule and none of them compete on specificity:
 * `single` (a date picked on its own, or a range of one day), `range-start`,
 * `range-end`, or `range-middle`. `data-today` is set only on a day that is
 * not selected, so the selected look always wins.
 */
function CalendarDayButton({ day: _day, modifiers, ...props }: DayButtonProps) {
  const ref = React.useRef<HTMLButtonElement>(null)
  // DayPicker's own DayButton does this: keyboard navigation moves focus by
  // flagging the day as focused, and the button takes it.
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const rangeStart = modifiers.range_start
  const rangeEnd = modifiers.range_end
  const selection =
    rangeStart && rangeEnd
      ? "single"
      : rangeStart
        ? "range-start"
        : rangeEnd
          ? "range-end"
          : modifiers.range_middle
            ? "range-middle"
            : modifiers.selected
              ? "single"
              : undefined

  return (
    <button
      ref={ref}
      data-selection={selection}
      data-today={(modifiers.today && !selection) || undefined}
      data-outside={modifiers.outside || undefined}
      {...props}
    />
  )
}

function CalendarChevron({ orientation, className }: ChevronProps) {
  const Icon =
    orientation === "left"
      ? ChevronLeft
      : orientation === "up"
        ? ChevronUp
        : orientation === "down"
          ? ChevronDown
          : ChevronRight
  return <Icon className={cn("h-4 w-4", className)} aria-hidden="true" />
}

const navButton = cn(
  buttonVariants({ variant: "outline" }),
  // pointer-events-auto: the nav bar above them lets clicks through to the caption.
  // translate-x-0: buttonVariants nudges icons right on hover, which reads as the
  // previous-month arrow moving the wrong way.
  "pointer-events-auto h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 hover:[&_svg]:translate-x-0",
  "aria-disabled:pointer-events-none aria-disabled:opacity-25"
)

/**
 * react-day-picker 9's class-name slots. Version 8's names (`caption`,
 * `nav_button`, `table`, `head_row`, `cell`, `day_selected`, …) are still
 * accepted by the type, but version 9 reads none of them.
 */
const defaultClassNames: NonNullable<CalendarProps["classNames"]> = {
  months: "relative flex flex-col gap-4 sm:flex-row",
  month: "flex flex-col gap-4",
  // px-8 keeps a long month name clear of the arrows.
  month_caption: "flex h-7 items-center justify-center px-8",
  caption_label: "text-sm font-medium",
  dropdowns: "flex h-7 items-center justify-center gap-1.5 text-sm font-medium",
  dropdown_root:
    "relative rounded-md border border-input shadow-xs has-focus-visible:ring-1 has-focus-visible:ring-ring",
  dropdown: "absolute inset-0 cursor-pointer opacity-0",
  // The arrows are pinned to the top of the months, not drawn in the flow beside
  // the grid, so a month of four, five or six weeks never moves them.
  nav: "pointer-events-none absolute inset-x-0 top-0 z-10 flex h-7 items-center justify-between",
  button_previous: navButton,
  button_next: navButton,
  // A real table: every weekday header shares its column with the dates under it.
  month_grid: "w-full border-separate border-spacing-x-0 border-spacing-y-1",
  weekday: "h-7 w-9 p-0 text-center text-[0.8rem] font-normal text-muted-foreground",
  week_number_header: "h-7 w-9 p-0 text-center text-[0.8rem] font-normal text-muted-foreground",
  week_number: "h-9 w-9 p-0 text-center text-[0.8rem] text-muted-foreground",
  day: "relative h-9 w-9 p-0 text-center text-sm focus-within:z-20",
  day_button: cn(
    buttonVariants({ variant: "ghost" }),
    "h-9 w-9 p-0 font-normal hover:[&_svg]:translate-x-0",
    // Offset, so the ring still shows around a selected day, whose fill is the ring color in Studio.
    "focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "aria-disabled:opacity-50",
    // Today is outlined and bold, never filled, so it is not mistaken for a selection.
    "data-[today=true]:border-muted-foreground data-[today=true]:font-semibold",
    "data-[selection=single]:bg-primary data-[selection=single]:text-primary-foreground data-[selection=single]:hover:text-primary-foreground",
    "data-[selection=range-start]:bg-primary data-[selection=range-start]:text-primary-foreground data-[selection=range-start]:hover:text-primary-foreground",
    "data-[selection=range-end]:bg-primary data-[selection=range-end]:text-primary-foreground data-[selection=range-end]:hover:text-primary-foreground",
    "data-[selection=range-middle]:rounded-none"
  ),
  // The band behind a range is drawn on the cells, so it runs unbroken across a
  // week. secondary, not accent: in Studio accent is a strong blue that reads as
  // a selection, and secondary is defined in every theme.
  range_start: "rounded-l-md bg-secondary",
  range_end: "rounded-r-md bg-secondary",
  range_middle: "bg-secondary first:rounded-l-md last:rounded-r-md",
  outside: "text-muted-foreground opacity-50",
  disabled: "text-muted-foreground",
  hidden: "invisible",
  footer: "pt-2 text-sm",
}

function Calendar({
  className,
  classNames,
  components,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      // A key you pass replaces that slot's default, as it always has.
      classNames={{ ...defaultClassNames, ...classNames }}
      components={{
        Chevron: CalendarChevron,
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
