import { Item } from '#contexts/items/domain/entities/item.entity';
import { Loan } from '#contexts/loans/domain/entities/loan.entity';

// Why the item can not be reserved, in the order the API checks. undefined if it can
export function getBorrowBlockReason(item: Item, myLoans: Loan[]): string | undefined {
  const open = myLoans.filter((loan) => loan.status === 'reserved' || loan.status === 'on_loan');
  const sameItem = open.find((loan) => loan.itemId === item.id);

  if (sameItem?.status === 'reserved') return 'You already have this item reserved';
  if (sameItem) return 'You already have this item on loan';
  if (open.some((loan) => loan.overdue)) return 'Return your overdue items before borrowing more';
  // Admins see hidden items, but nobody can borrow them
  if (item.hiddenAt) return 'This item is hidden';
  if (item.availableCopies === 0) return 'There are no copies left';
  return undefined;
}
