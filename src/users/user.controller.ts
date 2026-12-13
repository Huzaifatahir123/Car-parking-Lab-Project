

import { UsersService } from './user.service.js';
import { CreateOperatorDto } from './dto/create-operator.dto.js';
import {
  Body,
  Controller,
  Post,
  Get,
  Query,
  UseGuards,
  Param,
  Patch
} from '@nestjs/common';
import { UpdateOperatorDto } from './dto/update-operator.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/role.guard.js';
import { Roles } from '../auth/decorator/roles.decorator.js';
import { UserRole } from './enums/user-role.enum.js';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('operators')
  @Roles(UserRole.ADMIN)
  createOperator(@Body() dto: CreateOperatorDto) {
    return this.usersService.createOperator(dto);
  }
  @Get('operators')
findAllOperators(@Query('search') search?: string) {
  return this.usersService.findAllOperators(search);
}
@Get('operators/:id')
findOperatorById(@Param('id') id: string) {
  return this.usersService.findOperatorById(id);
}
@Patch('operators/:id')
@Roles(UserRole.ADMIN)
updateOperator(
  @Param('id') id: string,
  @Body() dto: UpdateOperatorDto,
) {
  return this.usersService.updateOperator(id, dto);
}
@Patch('operators/:id/activate')
@Roles(UserRole.ADMIN)
activateOperator(@Param('id') id: string) {
  return this.usersService.updateOperatorStatus(id, true);
}

@Patch('operators/:id/deactivate')
@Roles(UserRole.ADMIN)
deactivateOperator(@Param('id') id: string) {
  return this.usersService.updateOperatorStatus(id, false);
}
}