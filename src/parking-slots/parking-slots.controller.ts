
import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Param,
  UseGuards,
} from '@nestjs/common';

import { ParkingSlotsService } from './parking-slots.service.js';
import { CreateParkingSlotDto } from './dto/create-parking-slot.dto.js';
import { UpdateParkingSlotDto } from './dto/update-parking-slot.dto.js';
import { VehicleType } from './entities/slot-vehicle-type.entity.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/role.guard.js';
import { Roles } from '../auth/decorator/roles.decorator.js';
import { UserRole } from '../users/enums/user-role.enum.js';

@Controller('parking-slots')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ParkingSlotsController {
  constructor(
    private readonly parkingSlotsService: ParkingSlotsService,
  ) {}

  @Post()
  @Roles(UserRole.ADMIN)
  createSlot(@Body() dto: CreateParkingSlotDto) {
    return this.parkingSlotsService.createSlot(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  getAllSlots() {
    return this.parkingSlotsService.getAllSlots();
  }

  @Get('zone/:zoneId')
  @Roles(UserRole.ADMIN)
  getSlotsByZone(@Param('zoneId') zoneId: string) {
    return this.parkingSlotsService.getSlotsByZone(zoneId);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  getSlotById(@Param('id') id: string) {
    return this.parkingSlotsService.getSlotById(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  updateSlot(
    @Param('id') id: string,
    @Body() dto: UpdateParkingSlotDto,
  ) {
    return this.parkingSlotsService.updateSlot(id, dto);
  }

  @Patch(':id/vehicle-types')
  @Roles(UserRole.ADMIN)
  updateVehicleTypes(
    @Param('id') id: string,
    @Body('vehicleTypes') vehicleTypes: VehicleType[],
  ) {
    return this.parkingSlotsService.updateVehicleTypes(
      id,
      vehicleTypes,
    );
  }
}
