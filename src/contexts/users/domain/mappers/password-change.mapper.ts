import { Mapper } from '#contexts/shared/domain/mappers/mapper.contract';
import { PasswordChangeDTO } from '#contexts/users/domain/dtos/password-change.dto';
import { PasswordChange } from '#contexts/users/domain/entities/password-change.entity';

export class PasswordChangeMapper implements Mapper<PasswordChange, PasswordChangeDTO> {
  toDTO(entity: PasswordChange): PasswordChangeDTO {
    return {
      current_password: entity.currentPassword,
      new_password: entity.newPassword,
      refresh_token: entity.refreshToken
    };
  }

  toEntity(dto: PasswordChangeDTO): PasswordChange {
    return {
      currentPassword: dto.current_password,
      newPassword: dto.new_password,
      refreshToken: dto.refresh_token
    };
  }
}
