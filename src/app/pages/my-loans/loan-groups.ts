import { Loan } from '#contexts/loans/domain/entities/loan.entity';

export type LoanGroups = {
  overdue: Loan[];
  active: Loan[];
  returned: Loan[];
};

// Keeps the order of the API, newest first
export function groupLoans(loans: Loan[]): LoanGroups {
  const notReturned = loans.filter((loan) => !loan.returnedAt);
  return {
    // The API decides what is overdue, not the clock of the browser
    overdue: notReturned.filter((loan) => loan.overdue),
    active: notReturned.filter((loan) => !loan.overdue),
    returned: loans.filter((loan) => loan.returnedAt),
  };
}
