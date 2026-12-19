/**
 * Reads a date a person typed: "3/15/2030", "Mar 15, 2030", "Sept 7th, 2030",
 * "15 March 2030" or "2030-03-15". All-number dates are month first
 * (month/day/year), and years are written in full.
 *
 * Returns a Date at local midnight, the same kind of Date the Calendar hands
 * back when a day is picked, so typing and picking land on the same day in
 * every time zone. Nothing here goes through UTC.
 *
 * A date that is not on the calendar, such as Feb 30 or month 13, is refused
 * with a message, never rolled forward into the next month.
 */

export type DateInputResult =
  | { status: "empty" }
  | { status: "valid"; date: Date }
  | { status: "invalid"; reason: "format" | "nonexistent"; message: string }

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

const FORMAT_MESSAGE = "Enter a date such as 3/15/2030 or Mar 15, 2030."

/** A month's number (1–12) from its name or three or more of its first letters, "Sept." included. */
function monthFromName(word: string): number | null {
  const letters = word.toLowerCase().replace(/\.$/, "")
  if (letters.length < 3) return null
  const index = MONTHS.findIndex((name) => name.toLowerCase().startsWith(letters))
  return index < 0 ? null : index + 1
}

function daysInMonth(year: number, month: number): number {
  // Day 0 of the next month is the last day of this one. Local time, at noon,
  // so no daylight-saving change at midnight can move it.
  return new Date(year, month, 0, 12).getDate()
}

function build(year: number, month: number, day: number): DateInputResult {
  if (month < 1 || month > 12) {
    return {
      status: "invalid",
      reason: "nonexistent",
      message: `There is no month ${month}. Put the month first, as in 3/15/2030.`,
    }
  }
  const last = daysInMonth(year, month)
  if (day < 1 || day > last) {
    return {
      status: "invalid",
      reason: "nonexistent",
      message: `${MONTHS[month - 1]} ${year} has ${last} days, so there is no ${MONTHS[month - 1].slice(0, 3)} ${day}.`,
    }
  }
  const date = new Date(year, month - 1, day)
  // new Date(y, …) maps years 0–99 to 1900–1999.
  date.setFullYear(year)
  return { status: "valid", date }
}

/** Parse what was typed into a date field. */
export function parseDateInput(text: string): DateInputResult {
  const cleaned = text
    .trim()
    .replace(/,/g, " ")
    .replace(/(\d)(st|nd|rd|th)\b/gi, "$1")
    .replace(/\s+/g, " ")
  if (!cleaned) return { status: "empty" }

  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(cleaned)
  if (match) return build(Number(match[1]), Number(match[2]), Number(match[3]))

  match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(cleaned)
  if (match) return build(Number(match[3]), Number(match[1]), Number(match[2]))

  match = /^([a-z]+\.?) (\d{1,2}) (\d{4})$/i.exec(cleaned)
  const named = match
    ? { month: match[1], day: match[2], year: match[3] }
    : (match = /^(\d{1,2}) ([a-z]+\.?) (\d{4})$/i.exec(cleaned))
      ? { month: match[2], day: match[1], year: match[3] }
      : null
  if (named) {
    const month = monthFromName(named.month)
    if (month !== null) return build(Number(named.year), month, Number(named.day))
  }

  // A two-digit year is ambiguous: 3/15/30 could be 1930 or 2030.
  if (/^\d{1,2}[/.-]\d{1,2}[/.-]\d{2}$/.test(cleaned) || /^[a-z]+\.? \d{1,2} \d{2}$/i.test(cleaned)) {
    return {
      status: "invalid",
      reason: "format",
      message: "Write the year in full, as in 3/15/2030.",
    }
  }
  return { status: "invalid", reason: "format", message: FORMAT_MESSAGE }
}

/** The calendar day of a Date, as YYYY-MM-DD in local time. */
export function toDateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}
