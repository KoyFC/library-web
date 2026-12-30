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
  };

  it('puts each loan in one group only', () => {
    const late = { ...loan, id: 'late', overdue: true };
    const returned = { ...loan, id: 'returned', returnedAt: new Date('2026-01-10') };

    expect(groupLoans([loan, late, returned])).toEqual({
      overdue: [late],
      active: [loan],
      returned: [returned],
    });
  });
});
