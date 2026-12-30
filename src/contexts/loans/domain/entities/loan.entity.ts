export type LoanStatus =
  | 'reserved'
  | 'on_loan'
  | 'pickup_disputed'
  | 'return_reported'
  | 'return_disputed'
  | 'returned'
  | 'rejected'
  | 'cancelled'
  | 'expired'
  | 'voided'
  | 'lost';

// What can be asked for with POST /loans/:id/actions
export type LoanAction =
  | 'cancel'
  | 'hand_over'
  | 'reject'
  | 'confirm_pickup'
  | 'dispute_pickup'
  | 'keep_loan'
  | 'void_loan'
  | 'report_return'
  | 'withdraw_report'
  | 'confirm_return'
  | 'not_received'
  | 'not_returned'
  | 'mark_lost'
  | 'mark_found';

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
  // Deadline to pick it up, only while reserved
  expiresAt: Date | null;
  // Why it was last changed, when the action asked
  reason: string | null;
  // The borrower can still say if they got it
  pickupPending: boolean;
  // Disagreement, or a return nobody answered
  needsReview: boolean;
};

// For admins, who need to know who to give the item to
export type LoanWithUser = Loan & { userName: string; userEmail: string };

// Not finished yet: it takes a place in the limit and one per item
const OPEN_STATUSES: LoanStatus[] = [
  'reserved',
  'on_loan',
  'pickup_disputed',
  'return_reported',
  'return_disputed',
];

export function isOpenLoan({ status }: Loan): boolean {
  return OPEN_STATUSES.includes(status);
}
