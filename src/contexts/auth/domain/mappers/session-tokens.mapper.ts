import { Mapper } from '#contexts/shared/domain/mappers/mapper.contract';
import { SessionTokensDTO } from '#contexts/auth/domain/dtos/session-tokens.dto';
import { SessionTokens } from '#contexts/auth/domain/entities/session-tokens.entity';

export class SessionTokensMapper implements Mapper<SessionTokens, SessionTokensDTO> {
  toDTO(entity: SessionTokens): SessionTokensDTO {
    return { token: entity.token, refresh_token: entity.refreshToken };
  }

  toEntity(dto: SessionTokensDTO): SessionTokens {
    return { token: dto.token, refreshToken: dto.refresh_token };
  }
}
