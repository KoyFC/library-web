import { Loan, LoanAction } from '#contexts/loans/domain/entities/loan.entity';

export type MemberButton = { label: string; action: LoanAction };

// What the borrower can do now. The API checks it again
export function memberButtons({ status, pickupPending }: Loan): MemberButton[] {
  switch (status) {
    case 'reserved':
      return [{ label: 'Cancel', action: 'cancel' }];
    case 'on_loan': {
      const returned: MemberButton = { label: 'I returned it', action: 'report_return' };
      if (!pickupPending) return [returned];
      return [
        { label: 'I got it', action: 'confirm_pickup' },
        { label: "I didn't get it", action: 'dispute_pickup' },
        returned,
      ];
    }
    case 'return_reported':
      return [{ label: 'Withdraw report', action: 'withdraw_report' }];
    default:
      return [];
  }
}
