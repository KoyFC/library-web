import { Loan, LoanAction } from '#contexts/loans/domain/entities/loan.entity';

export type AdminButton = { label: string; action: LoanAction; needsReason?: boolean };

const LOST: AdminButton = { label: 'Mark lost', action: 'mark_lost', needsReason: true };

// What an admin can do now. The API checks it again
export function adminButtons({ status }: Loan): AdminButton[] {
  switch (status) {
    case 'reserved':
      return [
        { label: 'Hand over', action: 'hand_over' },
        { label: 'Reject', action: 'reject', needsReason: true },
      ];
    case 'on_loan':
      return [{ label: 'Mark returned', action: 'confirm_return' }, LOST];
    case 'pickup_disputed':
      return [
        { label: 'Keep loan', action: 'keep_loan', needsReason: true },
        { label: 'Void loan', action: 'void_loan' },
        LOST,
      ];
    case 'return_reported':
      return [
        { label: 'Confirm return', action: 'confirm_return' },
        { label: 'Not received', action: 'not_received', needsReason: true },
        LOST,
      ];
    case 'return_disputed':
      return [
        { label: 'Confirm return', action: 'confirm_return' },
        { label: 'Not returned', action: 'not_returned', needsReason: true },
        LOST,
      ];
    case 'lost':
      return [{ label: 'Found', action: 'mark_found' }];
    default:
      return [];
  }
}
