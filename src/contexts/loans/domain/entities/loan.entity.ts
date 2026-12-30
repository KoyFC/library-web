export type LoanStatus = 'reserved' | 'on_loan' | 'returned' | 'rejected' | 'cancelled';

// What can be asked for with POST /loans/:id/actions
export type LoanAction = 'cancel';

export type Loan = {
  id: string;
  userId: string;
  // null when the item was permanently deleted
  itemId: string | null;
  itemTitle: string;
  status: LoanStatus;
  statusSince: Date;
  // null until the item is handed over
  borrowedAt: Date | null;
  dueAt: Date | null;
  // null unless it was returned
  returnedAt: Date | null;
  overdue: boolean;
  // Why it was rejected
  reason: string | null;
};
