'use client';

import { Badge, DataTable, type DataTableColumn } from '@opencosmos/ui';

type Payment = { id: string; customer: string; status: 'Paid' | 'Due' | 'Late'; amount?: number; note: string };

const CUSTOMERS = ['Amara', 'Bao', 'Celeste', 'Dmitri', 'Esme', 'Farid', 'Greta', 'Hugo', 'Ines', 'Jun', 'Kofi', 'Lena'];

const PAYMENTS: Payment[] = CUSTOMERS.map((customer, i) => ({
  id: `INV-${104 + i}`,
  customer,
  status: (['Paid', 'Due', 'Paid', 'Late'] as const)[i % 4],
  amount: i === 4 ? undefined : 40 + ((i * 137) % 460),
  note: `Invoice INV-${104 + i} was sent to ${customer} by email.`,
}));

const COLUMNS: DataTableColumn<Payment>[] = [
  { accessorKey: 'customer', header: 'Customer' },
  {
    accessorKey: 'status',
    header: 'Status',
    meta: { hint: 'Late means more than thirty days past due.' },
    cell: ({ row: { original } }) => (
      <Badge size="sm" appearance="soft" variant={original.status === 'Paid' ? 'success' : original.status === 'Due' ? 'caution' : 'error'}>
        {original.status}
      </Badge>
    ),
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    meta: { align: 'right' },
    cell: ({ row: { original } }) => (original.amount === undefined ? '—' : `$${original.amount}.00`),
  },
];

/** DataTable needs columns and data, which the playground's prop controls can't make, so its page shows this one. */
export function DataTableDemo() {
  return (
    <div className="w-full">
      <DataTable
        label="Payments"
        columns={COLUMNS}
        data={PAYMENTS}
        pageSize={5}
        initialSorting={[{ id: 'amount', desc: true }]}
        getRowId={(payment) => payment.id}
        getDetailsName={(payment) => payment.id}
        renderDetails={(payment) => payment.note}
      />
    </div>
  );
}
