import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RoleAuthGuard } from 'src/auth/guards/role-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req) {
    return await this.userService.findUserById(req.user.id);
  }

  @Get('all')
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RoleAuthGuard)
  async getAllUser() {
    return await this.userService.findAllUser();
  }
}
