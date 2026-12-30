import { Loan } from '#contexts/loans/domain/entities/loan.entity';

export type LoanGroups = {
  reserved: Loan[];
  overdue: Loan[];
  active: Loan[];
  past: Loan[];
};

// Keeps the order of the API, newest first
export function groupLoans(loans: Loan[]): LoanGroups {
  const onLoan = loans.filter((loan) => loan.status === 'on_loan');
  return {
    reserved: loans.filter((loan) => loan.status === 'reserved'),
    // The API decides what is overdue, not the clock of the browser
    overdue: onLoan.filter((loan) => loan.overdue),
    active: onLoan.filter((loan) => !loan.overdue),
    past: loans.filter((loan) => loan.status !== 'reserved' && loan.status !== 'on_loan'),
  };
}
