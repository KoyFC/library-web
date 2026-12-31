import { Item } from '#contexts/items/domain/entities/item.entity';
import { Loan } from '#contexts/loans/domain/entities/loan.entity';
import { getBorrowBlockReason } from './borrow-block-reason';

describe('getBorrowBlockReason', () => {
  const item: Item = {
    id: '1',
    type: 'book',
    title: 'Dune',
    creator: 'Frank Herbert',
    description: null,
    totalCopies: 1,
    availableCopies: 1,
    createdAt: new Date(),
    hiddenAt: null,
    fetchedAt: new Date(),
  };
  const loan: Loan = {
    id: '2',
    userId: '3',
    itemId: 'other',
    itemTitle: 'Emma',
    status: 'on_loan',
    statusSince: new Date(),
    borrowedAt: new Date(),
    dueAt: new Date(),
    returnedAt: null,
    overdue: false,
    reason: null,
    pickupPending: false,
    needsReview: false,
    expiresAt: null,
  };

  it('allows an item with copies left', () => {
    const returned: Loan = { ...loan, itemId: item.id, status: 'returned' };

    expect(getBorrowBlockReason(item, [loan, returned])).toBeUndefined();
  });

  it('explains each case that blocks it', () => {
    expect(getBorrowBlockReason(item, [{ ...loan, itemId: item.id }])).toContain('already');
    const reserved: Loan = { ...loan, itemId: item.id, status: 'reserved' };
    expect(getBorrowBlockReason(item, [reserved])).toContain('reserved');
    const reported: Loan = { ...loan, itemId: item.id, status: 'return_reported' };
    expect(getBorrowBlockReason(item, [reported])).toContain('on loan');
    expect(getBorrowBlockReason(item, [{ ...loan, overdue: true }])).toContain('overdue');
    expect(getBorrowBlockReason({ ...item, hiddenAt: new Date() }, [])).toContain('hidden');
    expect(getBorrowBlockReason({ ...item, availableCopies: 0 }, [])).toContain('no copies');
  });
});
