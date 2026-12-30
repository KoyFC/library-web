export type LoanDTO = {
  id: string;
  user_id: string;
  item_id: string | null;
  item_title: string;
  borrowed_at: string;
  due_at: string;
  returned_at: string | null;
  overdue: boolean;
};
