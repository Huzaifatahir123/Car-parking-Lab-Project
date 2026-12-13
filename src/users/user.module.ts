import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from './entities/user.entity.js';
import { UsersService } from './user.service.js';
import { UsersBootstrap } from './user.bootstrap.js';
import { UsersController } from './user.controller.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AuthModule } from '../auth/auth.module.js';
@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    AuthModule
  ],
  controllers: [UsersController],
  providers: [
    UsersService,
    UsersBootstrap,
  
  ],
  exports: [
    UsersService,
  ],
})
export class UsersModule {}