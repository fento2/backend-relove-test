import { RoleType } from '../schemas/user.schema';

export class CreateUserDto {
  email: string;
  passwordHash: string;
  role?: RoleType;
}
