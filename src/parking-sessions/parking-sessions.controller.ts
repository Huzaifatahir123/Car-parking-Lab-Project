
import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
  Patch,
} from '@nestjs/common';

import { ParkingSessionsService } from './parking-sessions.service.js';
import { CheckInDto } from './dto/check-in.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/role.guard.js';
import { Roles } from '../auth/decorator/roles.decorator.js';
import { UserRole } from '../users/enums/user-role.enum.js';

@Controller('parking-sessions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.OPERATOR)
export class ParkingSessionsController {
  constructor(
    private readonly parkingSessionsService: ParkingSessionsService,
  ) {}

  @Post('check-in')
  checkIn(@Body() dto: CheckInDto, @Request() req: any) {
    return this.parkingSessionsService.checkIn(dto, req.user.id);
  }

  @Get('active')
  getActiveSessions() {
    return this.parkingSessionsService.getActiveSessions();
  }

  @Get(':id')
  getSessionById(@Param('id') id: string) {
    return this.parkingSessionsService.getSessionById(id);
  }
  @Patch(':id/check-out')
checkOut(
  @Param('id') id: string,
  @Request() req: any,
) {
  return this.parkingSessionsService.checkOut(id, req.user.id);
}
}
