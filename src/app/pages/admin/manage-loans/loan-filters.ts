import { isOpenLoan, LoanWithUser } from '#contexts/loans/domain/entities/loan.entity';

export type LoanView =
  'all' | 'reserved' | 'waiting' | 'review' | 'on_loan' | 'overdue' | 'history';

export type LoanFilters = { view: string; search: string };

export const LOAN_VIEWS: { value: LoanView; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'reserved', label: 'Reservations' },
  { value: 'waiting', label: 'Returns and disputes' },
  { value: 'review', label: 'Needs review' },
  { value: 'on_loan', label: 'On loan' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'history', label: 'History' },
];

const MATCHES: Record<LoanView, (loan: LoanWithUser) => boolean> = {
  all: () => true,
  reserved: (loan) => loan.status === 'reserved',
  waiting: (loan) => isOpenLoan(loan) && loan.status !== 'reserved' && loan.status !== 'on_loan',
  review: (loan) => loan.needsReview,
  on_loan: (loan) => loan.status === 'on_loan',
  overdue: (loan) => loan.overdue,
  history: (loan) => !isOpenLoan(loan),
};

// In the browser: the page already has every loan, to warn about late members
export function filterLoans(loans: LoanWithUser[], { view, search }: LoanFilters): LoanWithUser[] {
  const text = search.trim().toLowerCase();
  const matches = MATCHES[view as LoanView] ?? MATCHES.all;

  return loans.filter(
    (loan) =>
      matches(loan) &&
      [loan.itemTitle, loan.userName, loan.userEmail].some((value) =>
        value.toLowerCase().includes(text),
      ),
  );
}
