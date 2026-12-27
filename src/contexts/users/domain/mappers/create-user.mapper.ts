import { Mapper } from '#contexts/shared/domain/mappers/mapper.contract';
import { CreateUserDTO } from '#contexts/users/domain/dtos/create-user.dto';
import { CreateUser } from '#contexts/users/domain/entities/create-user.entity';

export class CreateUserMapper implements Mapper<CreateUser, CreateUserDTO> {
  toDTO(entity: CreateUser): CreateUserDTO {
    return { name: entity.name, email: entity.email, password: entity.password };
  }

  toEntity(dto: CreateUserDTO): CreateUser {
    return { name: dto.name, email: dto.email, password: dto.password };
  }
}
