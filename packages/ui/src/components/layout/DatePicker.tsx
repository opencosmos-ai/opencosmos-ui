"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { dateMatchModifiers, type Matcher } from "react-day-picker"

import { cn } from "../../lib/utils"
import { parseDateInput, toDateKey } from "../../lib/date-input"
import { Button } from "../actions/Button"
import { Calendar } from "../data-display/Calendar"
import { Input } from "../forms/Input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../overlays/Popover"

export interface DatePickerProps {
  date?: Date
  onDateChange?: (date: Date | undefined) => void
  placeholder?: string
  className?: string
  disabled?: boolean
  /**
   * Opt in to a text field beside the calendar button: "3/15/2030",
   * "Mar 15, 2030" and "Sept 7th, 2030" are all read. Off by default, so the
   * button-only picker is unchanged.
   *
   * While the text is not a whole, real date, `onDateChange` receives
   * `undefined`, the field is marked invalid, and a form around it will not
   * submit.
   */
  allowTyping?: boolean
  /** Days the calendar won't offer. With `allowTyping`, typing one is refused too. */
  disabledDates?: Matcher | Matcher[]
  /** On the text field with `allowTyping`, otherwise on the button. Pair it with a Label's `htmlFor`. */
  id?: string
  /** Adds a hidden input that carries the date to a form as YYYY-MM-DD, or "" when there is none. */
  name?: string
  /** With `allowTyping`, an empty field blocks the form from submitting. */
  required?: boolean
  /** The calendar button's accessible name with `allowTyping`. */
  calendarLabel?: string
  /** With `allowTyping`: the message for what's typed, or null once it's a valid date or empty. */
  onValidationChange?: (message: string | null) => void
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean | "true" | "false"
}

const asMatchers = (matchers: Matcher | Matcher[] | undefined): Matcher[] =>
  matchers === undefined ? [] : Array.isArray(matchers) ? matchers : [matchers]

export function DatePicker(props: DatePickerProps) {
  return props.allowTyping ? <TypedDatePicker {...props} /> : <ButtonDatePicker {...props} />
}

function ButtonDatePicker({
  date,
  onDateChange,
  placeholder = "Pick a date",
  className,
  disabled = false,
  disabledDates,
  id,
  name,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: DatePickerProps) {
  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            className={cn(
              "w-[280px] justify-start text-left font-normal",
              !date && "text-muted-foreground",
              className
            )}
            disabled={disabled}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date ? format(date, "PPP") : <span>{placeholder}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <Calendar
            mode="single"
            selected={date}
            onSelect={onDateChange}
            // Open on the chosen date's month, not today's.
            defaultMonth={date}
            disabled={disabledDates}
            // Six rows in every month, so the popover keeps its size and the
            // month arrows hold still, even when it opens above the button.
            fixedWeeks
            autoFocus
          />
        </PopoverContent>
      </Popover>
      {name && <input type="hidden" name={name} value={date ? toDateKey(date) : ""} />}
    </>
  )
}

const DISPLAY_FORMAT = "PP" // "Mar 15, 2030"

function TypedDatePicker({
  date,
  onDateChange,
  placeholder = "e.g. Mar 15, 2030",
  className,
  disabled = false,
  disabledDates,
  id,
  name,
  required = false,
  calendarLabel = "Choose date from calendar",
  onValidationChange,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: DatePickerProps) {
  const generatedId = React.useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const inputRef = React.useRef<HTMLInputElement>(null)

  const [text, setText] = React.useState(() => (date ? format(date, DISPLAY_FORMAT) : ""))
  const [showError, setShowError] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  // The last day this field reported, as YYYY-MM-DD, or "" for none. A `date`
  // that matches it is the parent echoing what was typed, and leaves the text
  // alone mid-edit. Anything else came from outside and replaces the text.
  const dateKey = date ? toDateKey(date) : ""
  const reported = React.useRef(dateKey)

  const matchers = asMatchers(disabledDates)

  /** What the text means: a usable date, nothing, or a problem to show. */
  const read = (value: string): { date?: Date; problem: string | null } => {
    const result = parseDateInput(value)
    if (result.status === "empty") return { problem: null }
    if (result.status === "invalid") return { problem: result.message }
    if (matchers.length && dateMatchModifiers(result.date, matchers)) {
      return { problem: `${format(result.date, DISPLAY_FORMAT)} isn't available. Choose another date.` }
    }
    return { date: result.date, problem: null }
  }

  const current = read(text)
  const message =
    current.problem ?? (required && !text.trim() ? "Enter a date." : null)

  const report = (next: Date | undefined) => {
    const key = next ? toDateKey(next) : ""
    if (key === reported.current) return
    reported.current = key
    onDateChange?.(next)
  }

  React.useEffect(() => {
    if (dateKey === reported.current) return
    reported.current = dateKey
    setText(date ? format(date, DISPLAY_FORMAT) : "")
    setShowError(false)
    // Only the day matters, and a new Date for the same day is no change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateKey])

  // The browser's own form check: a form will not submit while this is set.
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(current.problem ?? "")
  }, [current.problem])

  const onValidationChangeRef = React.useRef(onValidationChange)
  onValidationChangeRef.current = onValidationChange
  React.useEffect(() => {
    onValidationChangeRef.current?.(current.problem)
  }, [current.problem])

  const tidy = () => {
    if (current.date) setText(format(current.date, DISPLAY_FORMAT))
    setShowError(Boolean(current.problem))
  }

  const errorShown = showError && Boolean(message)
  const describedBy =
    [ariaDescribedBy, errorShown ? errorId : undefined].filter(Boolean).join(" ") || undefined

  return (
    <div className={cn("w-[280px]", className)}>
      <div className="flex items-center gap-2">
        <Input
          ref={inputRef}
          id={inputId}
          type="text"
          value={text}
          placeholder={placeholder}
          autoComplete="off"
          disabled={disabled}
          required={required}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={describedBy}
          aria-invalid={errorShown || ariaInvalid || undefined}
          style={
            errorShown
              ? { border: "1px solid var(--color-destructive, #ef4444)" }
              : undefined
          }
          onChange={(event) => {
            const value = event.target.value
            setText(value)
            const next = read(value)
            report(next.date)
            // Once an error is showing, it follows the typing; it first
            // appears on leaving the field, so it never interrupts a date
            // that is still being written.
            if (!next.problem) setShowError(false)
          }}
          onBlur={tidy}
          onKeyDown={(event) => {
            if (event.key === "Enter") tidy()
          }}
          onInvalid={(event) => {
            // Show our message in place of the browser's bubble.
            event.preventDefault()
            setShowError(true)
            event.currentTarget.focus()
          }}
        />
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="shrink-0"
              disabled={disabled}
              aria-label={calendarLabel}
            >
              <CalendarIcon className="h-4 w-4" aria-hidden="true" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto p-0">
            <Calendar
              mode="single"
              selected={current.date}
              defaultMonth={current.date ?? date}
              onSelect={(picked: Date | undefined) => {
                // Clicking the chosen day again only closes the calendar.
                if (picked) {
                  const day = new Date(picked.getFullYear(), picked.getMonth(), picked.getDate())
                  setText(format(day, DISPLAY_FORMAT))
                  setShowError(false)
                  report(day)
                }
                setOpen(false)
              }}
              disabled={disabledDates}
              fixedWeeks
              autoFocus
            />
          </PopoverContent>
        </Popover>
      </div>
      <p
        id={errorId}
        aria-live="polite"
        className={cn("text-sm font-medium text-destructive", errorShown && "mt-1.5")}
      >
        {errorShown ? message : null}
      </p>
      {name && (
        <input type="hidden" name={name} value={current.date ? toDateKey(current.date) : ""} />
      )}
    </div>
  )
}
