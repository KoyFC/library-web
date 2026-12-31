import { LoanWithUser } from '#contexts/loans/domain/entities/loan.entity';
import { filterLoans } from './loan-filters';

describe('filterLoans', () => {
  const loan: LoanWithUser = {
    id: '1',
    userId: '1',
    userName: 'Ana',
    userEmail: 'ana@example.com',
    itemId: '2',
    itemTitle: 'Dune',
    status: 'on_loan',
    statusSince: new Date('2026-01-01'),
    borrowedAt: new Date('2026-01-01'),
    dueAt: new Date('2026-01-15'),
    returnedAt: null,
    overdue: false,
    expiresAt: null,
    reason: null,
    pickupPending: false,
    needsReview: false,
  };
  const late: LoanWithUser = { ...loan, id: '2', itemTitle: 'Emma', overdue: true };

  it('combines the view with the search', () => {
    expect(filterLoans([loan, late], { view: 'all', search: '' })).toEqual([loan, late]);
    expect(filterLoans([loan, late], { view: 'overdue', search: '' })).toEqual([late]);
    expect(filterLoans([loan, late], { view: 'all', search: ' ANA@ ' })).toEqual([loan, late]);
    expect(filterLoans([loan, late], { view: 'overdue', search: 'dune' })).toEqual([]);
  });
});
