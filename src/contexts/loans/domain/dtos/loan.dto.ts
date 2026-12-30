import { LoanStatus } from '#contexts/loans/domain/entities/loan.entity';

export type LoanDTO = {
  id: string;
  user_id: string;
  item_id: string | null;
  item_title: string;
  status: LoanStatus;
  status_since: string;
  borrowed_at: string | null;
  due_at: string | null;
  returned_at: string | null;
  overdue: boolean;
  expires_at: string | null;
  reason: string | null;
  pickup_pending: boolean;
  needs_review: boolean;
};

export type LoanWithUserDTO = LoanDTO & { user_name: string; user_email: string };
