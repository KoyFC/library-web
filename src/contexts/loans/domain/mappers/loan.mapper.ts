import { Mapper } from '#contexts/shared/domain/mappers/mapper.contract';
import { LoanDTO, LoanWithUserDTO } from '#contexts/loans/domain/dtos/loan.dto';
import { Loan, LoanWithUser } from '#contexts/loans/domain/entities/loan.entity';

export class LoanMapper implements Mapper<Loan, LoanDTO> {
  toDTO(entity: Loan): LoanDTO {
    const {
      userId,
      itemId,
      itemTitle,
      statusSince,
      borrowedAt,
      dueAt,
      returnedAt,
      pickupPending,
      needsReview,
      expiresAt,
      ...rest
    } = entity;
    return {
      ...rest,
      pickup_pending: pickupPending,
      needs_review: needsReview,
      expires_at: expiresAt?.toISOString() ?? null,
      user_id: userId,
      item_id: itemId,
      item_title: itemTitle,
      status_since: statusSince.toISOString(),
      borrowed_at: borrowedAt?.toISOString() ?? null,
      due_at: dueAt?.toISOString() ?? null,
      returned_at: returnedAt?.toISOString() ?? null,
    };
  }

  toEntityWithUser({ user_name, user_email, ...dto }: LoanWithUserDTO): LoanWithUser {
    return { ...this.toEntity(dto), userName: user_name, userEmail: user_email };
  }

  toEntity(dto: LoanDTO): Loan {
    const {
      user_id,
      item_id,
      item_title,
      status_since,
      borrowed_at,
      due_at,
      returned_at,
      pickup_pending,
      needs_review,
      expires_at,
      ...rest
    } = dto;
    return {
      ...rest,
      pickupPending: pickup_pending,
      needsReview: needs_review,
      expiresAt: expires_at ? new Date(expires_at) : null,
      userId: user_id,
      itemId: item_id,
      itemTitle: item_title,
      statusSince: new Date(status_since),
      borrowedAt: borrowed_at ? new Date(borrowed_at) : null,
      dueAt: due_at ? new Date(due_at) : null,
      returnedAt: returned_at ? new Date(returned_at) : null,
    };
  }
}
