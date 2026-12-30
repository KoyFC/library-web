import { isOpenLoan, Loan } from '#contexts/loans/domain/entities/loan.entity';

export type LoanGroups<T extends Loan> = {
  reserved: T[];
  // Someone still has to answer: a return or a disagreement
  waiting: T[];
  overdue: T[];
  active: T[];
  past: T[];
};

// Keeps the order of the API, newest first
export function groupLoans<T extends Loan>(loans: T[]): LoanGroups<T> {
  const onLoan = loans.filter((loan) => loan.status === 'on_loan');
  return {
    reserved: loans.filter((loan) => loan.status === 'reserved'),
    waiting: loans.filter(
      (loan) => isOpenLoan(loan) && loan.status !== 'reserved' && loan.status !== 'on_loan',
    ),
    // The API decides what is overdue, not the clock of the browser
    overdue: onLoan.filter((loan) => loan.overdue),
    active: onLoan.filter((loan) => !loan.overdue),
    past: loans.filter((loan) => !isOpenLoan(loan)),
  };
}
