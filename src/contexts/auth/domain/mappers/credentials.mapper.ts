import { Mapper } from '../../../shared/domain/mappers/mapper.contract';
import { CredentialsDTO } from '../dtos/credentials.dto';
import { Credentials } from '../entities/credentials.entity';

export class CredentialsMapper implements Mapper<Credentials, CredentialsDTO> {
  toDTO(entity: Credentials): CredentialsDTO {
    return { email: entity.email, password: entity.password };
  }

  toEntity(dto: CredentialsDTO): Credentials {
    return { email: dto.email, password: dto.password };
  }
}
