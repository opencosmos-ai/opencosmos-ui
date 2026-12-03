import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { getPageNumbers, Pager } from './Pagination'

const shown = (page: number, count: number) => getPageNumbers(page, count).map((n) => n ?? '…').join(' ')

describe('getPageNumbers', () => {
  it('shows every number of a short run', () => {
    expect(shown(1, 1)).toBe('1')
    expect(shown(3, 5)).toBe('1 2 3 4 5')
  })

  it('keeps the ends and the neighbors of a long one', () => {
    expect(shown(1, 12)).toBe('1 2 … 12')
    expect(shown(6, 12)).toBe('1 … 5 6 7 … 12')
    expect(shown(12, 12)).toBe('1 … 11 12')
  })

  it('never hides a single page behind a gap', () => {
    expect(shown(4, 12)).toBe('1 2 3 4 5 … 12')
    expect(shown(9, 12)).toBe('1 … 8 9 10 11 12')
  })
})

describe('Pager', () => {
  it('says how far along it is, and marks the page', () => {
    render(<Pager label="Payments" page={2} pageSize={10} total={23} onPageChange={() => {}} />)
    expect(screen.getByRole('status')).toHaveTextContent('11–20 of 23')
    expect(screen.getByRole('navigation', { name: 'Payments, pages' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Page 1' })).not.toHaveAttribute('aria-current')
  })

  it('goes to a page, and a step either way', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pager label="Payments" page={2} pageSize={10} total={23} onPageChange={onPageChange} />)
    await user.click(screen.getByRole('button', { name: 'Page 3' }))
    await user.click(screen.getByRole('button', { name: 'Previous page' }))
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(onPageChange.mock.calls).toEqual([[3], [1], [3]])
  })

  it('goes nowhere past either end, and keeps the focus there', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pager label="Payments" page={3} pageSize={10} total={23} onPageChange={onPageChange} />)
    const next = screen.getByRole('button', { name: 'Next page' })
    expect(next).toHaveAttribute('aria-disabled', 'true')
    next.focus()
    await user.keyboard('{Enter}')
    expect(onPageChange).not.toHaveBeenCalled()
    expect(next).toHaveFocus()
  })

  it('draws nothing when everything fits on a page', () => {
    const { container } = render(<Pager label="Payments" page={1} pageSize={10} total={10} onPageChange={() => {}} />)
    expect(container).toBeEmptyDOMElement()
  })
})
