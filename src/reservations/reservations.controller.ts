
import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';

import { ReservationsService } from './reservations.service.js';

import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { CancelReservationDto } from './dto/cancel-reservation.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/role.guard.js';
import { Roles } from '../auth/decorator/roles.decorator.js';
import { UserRole } from '../users/enums/user-role.enum.js';

@Controller('reservations')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.OPERATOR)
export class ReservationsController {
  constructor(
    private readonly reservationsService: ReservationsService,
  ) {}

  @Post()
  createReservation(
    @Body() dto: CreateReservationDto,
    @Request() req: any,
  ) {
    return this.reservationsService.createReservation(
      dto,
      req.user.id,
    );
  }

  @Get()
  getAllReservations() {
    return this.reservationsService.getAllReservations();
  }

  @Get('customer/:customerId')
  getReservationsByCustomer(
    @Param('customerId') customerId: string,
  ) {
    return this.reservationsService.getReservationsByCustomer(customerId);
  }

  @Get(':id')
  getReservationById(@Param('id') id: string) {
    return this.reservationsService.getReservationById(id);
  }

  @Patch(':id/confirm')
  confirmReservation(@Param('id') id: string) {
    return this.reservationsService.confirmReservation(id);
  }

  @Patch(':id/cancel')
  cancelReservation(
    @Param('id') id: string,
    @Body() dto: CancelReservationDto,
  ) {
    return this.reservationsService.cancelReservation(id, dto);
  }
}
