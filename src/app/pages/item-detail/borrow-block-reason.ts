import { Item } from '#contexts/items/domain/entities/item.entity';
import { Loan } from '#contexts/loans/domain/entities/loan.entity';

// Why the item can not be borrowed, in the order the API checks. undefined if it can
export function getBorrowBlockReason(item: Item, myLoans: Loan[]): string | undefined {
  const onLoan = myLoans.filter((loan) => !loan.returnedAt);

  if (onLoan.some((loan) => loan.itemId === item.id)) return 'You already have this item on loan';
  if (onLoan.some((loan) => loan.overdue)) return 'Return your overdue items before borrowing more';
  // Admins see hidden items, but nobody can borrow them
  if (item.hiddenAt) return 'This item is hidden';
  if (item.availableCopies === 0) return 'There are no copies left';
  return undefined;
}
