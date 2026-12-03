import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ColumnDef } from '@tanstack/react-table'
import { describe, it, expect } from 'vitest'
import { DataTable } from './DataTable'

type Payment = { id: string; name: string; amount: number }

const payments: Payment[] = Array.from({ length: 23 }, (_, i) => ({
  id: `p${i + 1}`,
  name: `${String.fromCharCode(97 + ((i * 7) % 23))} payment`,
  amount: (i * 37) % 100,
}))

const columns: ColumnDef<Payment>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'amount', header: 'Amount', meta: { align: 'right', hint: 'In dollars' } },
  { id: 'note', header: 'Note', cell: () => 'n/a' },
]

/** The first cell of each row in the body, details rows left out. */
const names = () => within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row').map((row) => row.querySelector('td')?.textContent)
const amounts = () => within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row').map((row) => Number(row.querySelectorAll('td')[1].textContent))
const header = (name: string) => screen.getByRole('columnheader', { name })
const sortBy = (name: string) => screen.getByRole('button', { name })

describe('DataTable', () => {
  it('shows a page of rows in the order they came', () => {
    render(<DataTable columns={columns} data={payments} label="Payments" />)
    expect(screen.getByRole('table', { name: 'Payments' })).toBeInTheDocument()
    expect(names()).toEqual(payments.slice(0, 10).map((p) => p.name))
    expect(screen.getByRole('status')).toHaveTextContent('1–10 of 23')
  })

  it('sorts text from A and figures from the largest, then the other way', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={payments} pageSize={23} />)

    await user.click(sortBy('Name'))
    expect(names()).toEqual(payments.map((p) => p.name).sort())
    expect(header('Name')).toHaveAttribute('aria-sort', 'ascending')
    expect(header('Amount')).toHaveAttribute('aria-sort', 'none')

    await user.click(sortBy('Amount'))
    expect(amounts()).toEqual(payments.map((p) => p.amount).sort((a, b) => b - a))
    expect(header('Amount')).toHaveAttribute('aria-sort', 'descending')
    expect(header('Name')).toHaveAttribute('aria-sort', 'none')

    await user.click(sortBy('Amount'))
    expect(header('Amount')).toHaveAttribute('aria-sort', 'ascending')
    await user.click(sortBy('Amount'))
    expect(header('Amount')).toHaveAttribute('aria-sort', 'descending')
  })

  it('a column with nothing to sort by, or with sorting off, has a plain header', () => {
    render(<DataTable columns={[{ accessorKey: 'name', header: 'Name', enableSorting: false }, columns[2]]} data={payments} />)
    expect(screen.queryByRole('button', { name: 'Name' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Note' })).not.toBeInTheDocument()
    expect(header('Name')).not.toHaveAttribute('aria-sort')
  })

  it('starts in the sort it is given', () => {
    render(<DataTable columns={columns} data={payments} initialSorting={[{ id: 'amount', desc: true }]} pageSize={23} />)
    expect(amounts()[0]).toBe(Math.max(...payments.map((p) => p.amount)))
    expect(header('Amount')).toHaveAttribute('aria-sort', 'descending')
  })

  it('pages, and a new sort goes back to the first page', async () => {
    const user = userEvent.setup()
    render(<DataTable columns={columns} data={payments} />)
    await user.click(screen.getByRole('button', { name: 'Page 3' }))
    expect(screen.getByRole('status')).toHaveTextContent('21–23 of 23')
    expect(names()).toHaveLength(3)

    await user.click(sortBy('Name'))
    expect(screen.getByRole('status')).toHaveTextContent('1–10 of 23')
  })

  it('new data leaves the reader on their page, unless the page is gone', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<DataTable columns={columns} data={payments} />)
    await user.click(screen.getByRole('button', { name: 'Page 2' }))
    rerender(<DataTable columns={columns} data={[...payments]} />)
    expect(screen.getByRole('status')).toHaveTextContent('11–20 of 23')

    rerender(<DataTable columns={columns} data={payments.slice(0, 4)} />)
    expect(names()).toHaveLength(4)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('opens a row to its details, and keeps it open when the data is refreshed', async () => {
    const user = userEvent.setup()
    const table = (data: Payment[]) => (
      <DataTable columns={columns} data={data} getRowId={(row) => row.id} getDetailsName={(row) => row.name} renderDetails={(row) => <p>About {row.id}</p>} />
    )
    const { rerender } = render(table(payments))
    const toggle = screen.getByRole('button', { name: `Show details for ${payments[1].name}` })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)
    const details = screen.getByText('About p2').closest('tr') as HTMLElement
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle.getAttribute('aria-controls')).toBe(details.id)
    expect(details.querySelector('td')).toHaveAttribute('colspan', '4')
    expect(screen.queryByText('About p1')).not.toBeInTheDocument()

    rerender(table([{ id: 'p0', name: 'new', amount: 1 }, ...payments]))
    expect(screen.getByText('About p2')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: `Hide details for ${payments[1].name}` }))
    expect(screen.queryByText('About p2')).not.toBeInTheDocument()
  })

  it('rows with no value sort last in either direction', async () => {
    const user = userEvent.setup()
    const some = [{ id: 'a', name: 'a', amount: undefined }, { id: 'b', name: 'b', amount: 5 }, { id: 'c', name: 'c', amount: 9 }]
    render(<DataTable<(typeof some)[number], unknown> columns={[{ accessorKey: 'name', header: 'Name' }, { accessorKey: 'amount', header: 'Amount' }]} data={some} />)
    await user.click(sortBy('Amount'))
    const first = names()
    await user.click(sortBy('Amount'))
    expect([first, names()].map((order) => order.join('')).sort()).toEqual(['bca', 'cba'])
  })

  it('shows every row when paging is off', () => {
    render(<DataTable columns={columns} data={payments} pageSize={false} />)
    expect(names()).toHaveLength(23)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('says when there is nothing to show', () => {
    render(<DataTable columns={columns} data={[]} empty="No payments yet." />)
    expect(screen.getByText('No payments yet.')).toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('a custom header still draws itself', () => {
    render(<DataTable columns={[{ accessorKey: 'name', header: () => <em>Mine</em> }]} data={payments} />)
    expect(screen.getByText('Mine').tagName).toBe('EM')
    expect(screen.queryByRole('button', { name: 'Mine' })).not.toBeInTheDocument()
  })
})
