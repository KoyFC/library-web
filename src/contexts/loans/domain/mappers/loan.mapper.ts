import { Mapper } from '#contexts/shared/domain/mappers/mapper.contract';
import { LoanDTO } from '#contexts/loans/domain/dtos/loan.dto';
import { Loan } from '#contexts/loans/domain/entities/loan.entity';

export class LoanMapper implements Mapper<Loan, LoanDTO> {
  toDTO(entity: Loan): LoanDTO {
    const { userId, itemId, itemTitle, borrowedAt, dueAt, returnedAt, ...rest } = entity;
    return {
      ...rest,
      user_id: userId,
      item_id: itemId,
      item_title: itemTitle,
      borrowed_at: borrowedAt.toISOString(),
      due_at: dueAt.toISOString(),
      returned_at: returnedAt?.toISOString() ?? null,
    };
  }

  toEntity(dto: LoanDTO): Loan {
    const { user_id, item_id, item_title, borrowed_at, due_at, returned_at, ...rest } = dto;
    return {
      ...rest,
      userId: user_id,
      itemId: item_id,
      itemTitle: item_title,
      borrowedAt: new Date(borrowed_at),
      dueAt: new Date(due_at),
      returnedAt: returned_at ? new Date(returned_at) : null,
    };
  }
}
