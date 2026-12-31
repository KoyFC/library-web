import { Loan } from '#contexts/loans/domain/entities/loan.entity';
import { groupLoans } from './loan-groups';

describe('groupLoans', () => {
  const loan: Loan = {
    id: 'active',
    userId: '1',
    itemId: '2',
    itemTitle: 'Dune',
    status: 'on_loan',
    statusSince: new Date('2026-01-01'),
    borrowedAt: new Date('2026-01-01'),
    dueAt: new Date('2026-01-15'),
    returnedAt: null,
    overdue: false,
    reason: null,
    pickupPending: false,
    needsReview: false,
    expiresAt: null,
  };

  it('puts each loan in one group only', () => {
    const late: Loan = { ...loan, id: 'late', overdue: true };
    const reserved: Loan = { ...loan, id: 'reserved', status: 'reserved' };
    const reported: Loan = { ...loan, id: 'reported', status: 'return_reported' };
    const returned: Loan = { ...loan, id: 'returned', status: 'returned' };

    expect(groupLoans([loan, late, reserved, reported, returned])).toEqual({
      reserved: [reserved],
      waiting: [reported],
      overdue: [late],
      active: [loan],
      past: [returned],
    });
  });
});
