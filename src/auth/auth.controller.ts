import {
  Body,
  Controller,
  Post,
  Get,
  UseGuards,
  Req,
} from '@nestjs/common';

import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login-dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { Roles } from './decorator/roles.decorator.js';
import { RolesGuard } from './guards/role.guard.js';
import { UserRole } from '../users/enums/user-role.enum.js';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
  @UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Get('admin-only')
adminOnly() {
  return {
    message: 'Welcome Admin! You have permission.',
  };
}
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Req() request: any) {
    return request.user;
  }
}