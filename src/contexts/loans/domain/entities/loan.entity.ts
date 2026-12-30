export type Loan = {
  id: string;
  userId: string;
  // null when the item was permanently deleted
  itemId: string | null;
  itemTitle: string;
  borrowedAt: Date;
  dueAt: Date;
  // null while the item is on loan
  returnedAt: Date | null;
  overdue: boolean;
};
