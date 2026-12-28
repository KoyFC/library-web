import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '#environment';
import { sendRequest } from '#contexts/shared/infrastructure/send-request';
import { PublicUserDTO } from '#contexts/users/domain/dtos/public-user.dto';
import { UserRepository } from './user.repository.contract';

@Service()
export class UserHttpRepository extends UserRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/users`;

  override getCurrentUser(): Promise<PublicUserDTO> {
    return sendRequest(this.http.get<PublicUserDTO>(`${this.url}/me`));
  }
}
