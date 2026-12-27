import { Mapper } from '../../../shared/domain/mappers/mapper.contract';
import { PublicUserMapper } from '../../../users/domain/mappers/public-user.mapper';
import { SessionDTO } from '../dtos/session.dto';
import { Session } from '../entities/session.entity';

export class SessionMapper implements Mapper<Session, SessionDTO> {
  private readonly userMapper = new PublicUserMapper();

  toDTO(entity: Session): SessionDTO {
    return {
      token: entity.token,
      refresh_token: entity.refreshToken,
      user: this.userMapper.toDTO(entity.user),
    };
  }

  toEntity(dto: SessionDTO): Session {
    return {
      token: dto.token,
      refreshToken: dto.refresh_token,
      user: this.userMapper.toEntity(dto.user),
    };
  }
}
