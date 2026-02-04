import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto, RegisterDTO } from './dto/register.dto';
import { UsersService } from 'src/users/users.service';
import { hashPassword } from 'src/common/utils/hashPassword';
import { compare } from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
  ) {}
  async register(data: RegisterDTO) {
    const existingUser = await this.userService.findUserByEmail(data.email);

    if (existingUser) {
      throw new ConflictException('email already used');
    }

    const passwordHash = await hashPassword(data.password);

    const newUser = await this.userService.createUser({
      passwordHash,
      ...data,
    });

    if (!newUser) {
      throw new InternalServerErrorException('failed to craete user');
    }
    return {
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
    };
  }

  async login(data: LoginDto) {
    const user = await this.userService.findUserByEmailWithPassword(data.email);

    if (!user) {
      throw new UnauthorizedException('Email or password wrong');
    }

    const comparePassword = await compare(data.password, user.passwordHash);

    if (!comparePassword) {
      throw new UnauthorizedException('Email or password wrong');
    }

    const payloadAccessToken = {
      id: user._id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payloadAccessToken, {
      expiresIn: '1m',
    });

    const refreshToken = this.jwtService.sign(
      { id: user._id },
      { expiresIn: '7d', secret: process.env.JWT_REFRESH_SECRET },
    );

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      accessToken,
      refreshToken,
    };
  }

  async verifyRefreshToken(token: string) {
    try {
      const payload = this.jwtService.verify<{ id: string }>(token, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      if (!payload || !payload.id) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const user = await this.userService.findUserById(payload.id);

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const payloadAccessToken = {
        id: user._id,
        email: user.email,
        role: user.role,
      };

      const accessToken = this.jwtService.sign(payloadAccessToken, {
        expiresIn: '1m',
      });

      return { accessToken };
    } catch (err) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}
