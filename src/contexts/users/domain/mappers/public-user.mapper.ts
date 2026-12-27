import { Mapper } from '#contexts/shared/domain/mappers/mapper.contract';
import { PublicUserDTO } from '#contexts/users/domain/dtos/public-user.dto';
import { User } from '#contexts/users/domain/entities/user.entity';

export class PublicUserMapper implements Mapper<User, PublicUserDTO> {
  toDTO(entity: User): PublicUserDTO {
    const { createdAt, ...rest } = entity;
    return { ...rest, created_at: createdAt.toISOString() };
  }

  toEntity(dto: PublicUserDTO): User {
    const { created_at, ...rest } = dto;
    return { ...rest, createdAt: new Date(created_at) };
  }
}
