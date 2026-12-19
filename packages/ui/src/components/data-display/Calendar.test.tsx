import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { Calendar } from './Calendar'

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day)
const dayButton = (container: HTMLElement, iso: string) =>
  container.querySelector(`td[data-day="${iso}"] button`) as HTMLButtonElement

describe('Calendar (react-day-picker 9 slots)', () => {
  it('styles the grid through version 9 slot names, so weekdays sit in their own columns', () => {
    const { container } = render(<Calendar mode="single" defaultMonth={d(2026, 2, 1)} />)
    const headers = container.querySelectorAll('thead th')
    expect(headers).toHaveLength(7)
    headers.forEach((th) => expect(th.className).toContain('w-9'))
    container.querySelectorAll('tbody tr:first-child td').forEach((td) => expect(td.className).toContain('w-9'))
    expect(container.querySelector('table')?.className).toContain('border-separate')
  })

  it('pins the month arrows to the top of the months, outside the grid', () => {
    const { container } = render(<Calendar mode="single" defaultMonth={d(2026, 5, 1)} />)
    const nav = container.querySelector('nav')!
    expect(nav.className).toContain('absolute')
    expect(nav.className).toContain('top-0')
    expect(nav.parentElement?.className).toContain('relative')
    const prev = screen.getByRole('button', { name: /previous month/i })
    expect(prev.className).toContain('h-7')
    expect(prev.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('marks the selected day, today and disabled days', () => {
    const { container } = render(
      <Calendar
        mode="single"
        selected={d(2026, 2, 18)}
        today={d(2026, 2, 10)}
        defaultMonth={d(2026, 2, 1)}
        disabled={{ before: d(2026, 2, 5) }}
      />
    )
    const selected = dayButton(container, '2026-02-18')
    expect(selected).toHaveAttribute('data-selection', 'single')
    expect(selected.className).toContain('data-[selection=single]:bg-primary')
    expect(dayButton(container, '2026-02-10')).toHaveAttribute('data-today', 'true')
    expect(dayButton(container, '2026-02-03')).toBeDisabled()
    expect(container.querySelector('td[data-day="2026-02-03"]')?.className).toContain('text-muted-foreground')
  })

  it('never marks a selected day as today, so the selected look wins', () => {
    const { container } = render(
      <Calendar mode="single" selected={d(2026, 2, 10)} today={d(2026, 2, 10)} defaultMonth={d(2026, 2, 1)} />
    )
    const day = dayButton(container, '2026-02-10')
    expect(day).toHaveAttribute('data-selection', 'single')
    expect(day).not.toHaveAttribute('data-today')
  })

  it('draws a range as two ends and a band', () => {
    const { container } = render(
      <Calendar mode="range" selected={{ from: d(2026, 3, 9), to: d(2026, 3, 12) }} defaultMonth={d(2026, 3, 1)} />
    )
    expect(dayButton(container, '2026-03-09')).toHaveAttribute('data-selection', 'range-start')
    expect(dayButton(container, '2026-03-10')).toHaveAttribute('data-selection', 'range-middle')
    expect(dayButton(container, '2026-03-12')).toHaveAttribute('data-selection', 'range-end')
    expect(container.querySelector('td[data-day="2026-03-09"]')?.className).toContain('rounded-l-md')
    expect(container.querySelector('td[data-day="2026-03-11"]')?.className).toContain('bg-secondary')
    expect(dayButton(container, '2026-03-13')).not.toHaveAttribute('data-selection')
  })

  it('selects in single, multiple and range modes', async () => {
    const user = userEvent.setup()
    const single = vi.fn()
    const { container, unmount } = render(<Calendar mode="single" onSelect={single} defaultMonth={d(2026, 2, 1)} />)
    await user.click(dayButton(container, '2026-02-18'))
    expect(single.mock.calls[0][0]).toEqual(d(2026, 2, 18))
    unmount()

    const multiple = vi.fn()
    const m = render(<Calendar mode="multiple" selected={[d(2026, 2, 2)]} onSelect={multiple} defaultMonth={d(2026, 2, 1)} />)
    await user.click(dayButton(m.container, '2026-02-04'))
    expect(multiple.mock.calls[0][0]).toEqual([d(2026, 2, 2), d(2026, 2, 4)])
    m.unmount()

    const range = vi.fn()
    const r = render(<Calendar mode="range" selected={{ from: d(2026, 2, 2), to: undefined }} onSelect={range} defaultMonth={d(2026, 2, 1)} />)
    await user.click(dayButton(r.container, '2026-02-06'))
    expect(range.mock.calls[0][0]).toEqual({ from: d(2026, 2, 2), to: d(2026, 2, 6) })
  })

  it('moves focus between days with the arrow keys', async () => {
    const user = userEvent.setup()
    const { container } = render(<Calendar mode="single" selected={d(2026, 2, 18)} defaultMonth={d(2026, 2, 1)} autoFocus />)
    expect(dayButton(container, '2026-02-18')).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(dayButton(container, '2026-02-19')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(dayButton(container, '2026-02-26')).toHaveFocus()
  })

  it('lets a class-name override replace its slot, and keeps the others', () => {
    const { container } = render(
      <Calendar
        mode="single"
        selected={d(2026, 2, 18)}
        defaultMonth={d(2026, 2, 1)}
        className="rounded-md border"
        classNames={{ day_button: 'my-day', selected: 'my-selected' }}
      />
    )
    const button = dayButton(container, '2026-02-18')
    expect(button.className).toBe('my-day')
    expect(button.parentElement?.className).toContain('my-selected')
    expect(container.querySelector('thead th')?.className).toContain('w-9')
    expect((container.firstChild as HTMLElement).className).toContain('p-3')
    expect((container.firstChild as HTMLElement).className).toContain('rounded-md border')
  })

  it('lets a component override replace one part and keeps the rest', () => {
    const { container } = render(
      <Calendar
        mode="single"
        selected={d(2026, 2, 18)}
        defaultMonth={d(2026, 2, 1)}
        components={{ Chevron: () => <span data-testid="my-chevron" /> }}
      />
    )
    expect(screen.getAllByTestId('my-chevron')).toHaveLength(2)
    expect(dayButton(container, '2026-02-18')).toHaveAttribute('data-selection', 'single')
  })

  it('keeps fixedWeeks to six rows, so the popover never changes height', () => {
    const { container } = render(<Calendar mode="single" defaultMonth={d(2026, 2, 1)} fixedWeeks />)
    expect(container.querySelectorAll('tbody tr')).toHaveLength(6)
  })
})
