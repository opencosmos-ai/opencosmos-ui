import * as React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { DatePicker } from './DatePicker'

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day)
const lastDate = (fn: ReturnType<typeof vi.fn>) => fn.mock.calls[fn.mock.calls.length - 1]?.[0] as Date | undefined
const key = (date: Date | undefined) =>
  date ? `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes()}` : 'none'

/** A parent that owns the date, as a real form does. */
function Controlled({ initial, onChange, ...props }: { initial?: Date; onChange?: (d: Date | undefined) => void } & Partial<React.ComponentProps<typeof DatePicker>>) {
  const [date, setDate] = React.useState<Date | undefined>(initial)
  return (
    <>
      <label htmlFor="when">When</label>
      <DatePicker
        id="when"
        allowTyping
        date={date}
        onDateChange={(next) => {
          setDate(next)
          onChange?.(next)
        }}
        {...props}
      />
      <button type="button" onClick={() => setDate(d(2031, 1, 1))}>Set from outside</button>
      <button type="button" onClick={() => setDate(undefined)}>Clear from outside</button>
      <output data-testid="state">{key(date)}</output>
    </>
  )
}

describe('DatePicker, button only (the default)', () => {
  it('is unchanged: a button with the date, and no text field', () => {
    render(<DatePicker date={d(2030, 3, 15)} onDateChange={() => {}} />)
    expect(screen.getByRole('button', { name: /march 15th, 2030/i })).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('shows the placeholder without a date', () => {
    render(<DatePicker placeholder="Pick a day" />)
    expect(screen.getByRole('button', { name: /pick a day/i })).toBeInTheDocument()
  })

  it("opens on the chosen date's month, and picks a day", async () => {
    const user = userEvent.setup()
    const onDateChange = vi.fn()
    render(<DatePicker date={d(2030, 3, 15)} onDateChange={onDateChange} />)
    await user.click(screen.getByRole('button', { name: /march 15th, 2030/i }))
    expect(await screen.findByText('March 2030')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /march 20th, 2030/i }))
    expect(key(lastDate(onDateChange))).toBe('2030-3-20 0:0')
  })
})

describe('DatePicker allowTyping', () => {
  it('reads each documented format and reports a local-midnight date', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    const input = screen.getByRole('textbox', { name: 'When' })
    for (const [text, expected] of [
      ['3/15/2030', '2030-3-15 0:0'],
      ['Mar 15, 2030', '2030-3-15 0:0'],
      ['Sept 7th, 2030', '2030-9-7 0:0'],
    ] as const) {
      await user.clear(input)
      await user.type(input, text)
      expect(key(lastDate(onChange)), text).toBe(expected)
      expect(input).not.toHaveAttribute('aria-invalid')
    }
  })

  it('tidies the text to one format when the field is left', async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    const input = screen.getByRole('textbox', { name: 'When' })
    await user.type(input, '3/15/2030')
    expect(input).toHaveValue('3/15/2030') // left alone while typing, though the parent echoed it
    await user.tab()
    expect(input).toHaveValue('Mar 15, 2030')
  })

  it('refuses Feb 30 with a clear error, and reports no date rather than the previous one', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Controlled initial={d(2030, 3, 15)} onChange={onChange} />)
    const input = screen.getByRole('textbox', { name: 'When' })
    await user.clear(input)
    await user.type(input, 'Feb 30, 2030')
    expect(lastDate(onChange)).toBeUndefined()
    expect(screen.getByTestId('state')).toHaveTextContent('none')
    // Not shown mid-typing; shown once the field is left.
    expect(input).not.toHaveAttribute('aria-invalid')
    await user.tab()
    expect(input).toHaveValue('Feb 30, 2030') // never rolled to Mar 2
    expect(input).toHaveAttribute('aria-invalid', 'true')
    const error = document.getElementById(input.getAttribute('aria-describedby')!.split(' ').pop()!)
    expect(error).toHaveTextContent('February 2030 has 28 days, so there is no Feb 30.')
    expect(input.validity.customError).toBe(true)
  })

  it('clears the error as soon as the text becomes a date', async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    const input = screen.getByRole('textbox', { name: 'When' })
    await user.type(input, 'Feb 30, 2030')
    await user.tab()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    await user.clear(input)
    await user.type(input, 'Feb 28, 2030')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(input.validity.valid).toBe(true)
    expect(screen.getByTestId('state')).toHaveTextContent('2030-2-28')
  })

  it('keeps a form from submitting while the text is invalid', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Controlled initial={d(2030, 3, 15)} name="goal" />
        <button type="submit">Save</button>
      </form>
    )
    const input = screen.getByRole('textbox', { name: 'When' })
    await user.clear(input)
    await user.type(input, '2/30/2030')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveFocus()

    await user.clear(input)
    await user.type(input, '3/16/2030')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    const form = screen.getByRole('button', { name: 'Save' }).closest('form')!
    expect(new FormData(form).get('goal')).toBe('2030-03-16')
  })

  it('follows a date set from outside, and a clear from outside', async () => {
    const user = userEvent.setup()
    render(<Controlled initial={d(2030, 3, 15)} />)
    const input = screen.getByRole('textbox', { name: 'When' })
    expect(input).toHaveValue('Mar 15, 2030')
    await user.click(screen.getByRole('button', { name: 'Set from outside' }))
    expect(input).toHaveValue('Jan 1, 2031')
    await user.click(screen.getByRole('button', { name: 'Clear from outside' }))
    expect(input).toHaveValue('')
  })

  it('follows a new date prop on rerender, and ignores a new Date for the same day', () => {
    const onDateChange = vi.fn()
    const { rerender } = render(<DatePicker allowTyping aria-label="When" date={d(2030, 3, 15)} onDateChange={onDateChange} />)
    const input = screen.getByRole('textbox', { name: 'When' })
    rerender(<DatePicker allowTyping aria-label="When" date={d(2030, 4, 1)} onDateChange={onDateChange} />)
    expect(input).toHaveValue('Apr 1, 2030')
    rerender(<DatePicker allowTyping aria-label="When" date={new Date(2030, 3, 1)} onDateChange={onDateChange} />)
    expect(input).toHaveValue('Apr 1, 2030')
    expect(onDateChange).not.toHaveBeenCalled()
  })

  it('refuses a typed date the calendar disables', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} disabledDates={{ before: d(2026, 1, 1) }} />)
    const input = screen.getByRole('textbox', { name: 'When' })
    await user.type(input, '3/15/2020')
    await user.tab()
    expect(onChange).not.toHaveBeenCalled()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText("Mar 15, 2020 isn't available. Choose another date.")).toBeInTheDocument()
  })

  it('picks from the calendar into the same field, and Escape returns focus to the button', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Controlled initial={d(2030, 3, 15)} onChange={onChange} />)
    const calendarButton = screen.getByRole('button', { name: 'Choose date from calendar' })

    await user.click(calendarButton)
    expect(await screen.findByText('March 2030')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('button', { name: /march 15th, 2030/i })).toHaveFocus())
    await user.keyboard('{Escape}')
    expect(screen.queryByText('March 2030')).not.toBeInTheDocument()
    expect(calendarButton).toHaveFocus()

    await user.click(calendarButton)
    await user.click(await screen.findByRole('button', { name: /march 22nd, 2030/i }))
    expect(screen.getByRole('textbox', { name: 'When' })).toHaveValue('Mar 22, 2030')
    expect(key(lastDate(onChange))).toBe('2030-3-22 0:0')
    expect(screen.queryByText('March 2030')).not.toBeInTheDocument()
  })

  it('opens the calendar on the month just typed', async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    await user.type(screen.getByRole('textbox', { name: 'When' }), 'Sept 7th, 2030')
    await user.click(screen.getByRole('button', { name: 'Choose date from calendar' }))
    expect(await screen.findByText('September 2030')).toBeInTheDocument()
  })

  it('reports validation changes to the caller', async () => {
    const user = userEvent.setup()
    const onValidationChange = vi.fn()
    render(<Controlled onValidationChange={onValidationChange} />)
    await user.type(screen.getByRole('textbox', { name: 'When' }), 'Feb 30, 2030')
    expect(onValidationChange).toHaveBeenLastCalledWith('February 2030 has 28 days, so there is no Feb 30.')
    await user.keyboard('{Backspace>12/}')
    expect(onValidationChange).toHaveBeenLastCalledWith(null)
  })
})
