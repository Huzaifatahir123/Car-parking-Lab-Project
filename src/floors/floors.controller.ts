
import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  UseGuards,
} from '@nestjs/common';

import { FloorsService } from './floors.service.js';
import { CreateFloorDto } from './dto/create-floor.dto.js';
import { UpdateFloorDto } from './dto/update-floor.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/role.guard.js';
import { Roles } from '../auth/decorator/roles.decorator.js';
import { UserRole } from '../users/enums/user-role.enum.js';

@Controller('floors')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FloorsController {
  constructor(private readonly floorsService: FloorsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  createFloor(@Body() dto: CreateFloorDto) {
    return this.floorsService.createFloor(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  getAllFloors() {
    return this.floorsService.getAllFloors();
  }

  @Get('facility/:facilityId')
  @Roles(UserRole.ADMIN)
  getFloorsByFacility(@Param('facilityId') facilityId: string) {
    return this.floorsService.getFloorsByFacility(facilityId);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  getFloorById(@Param('id') id: string) {
    return this.floorsService.getFloorById(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  updateFloor(
    @Param('id') id: string,
    @Body() dto: UpdateFloorDto,
  ) {
    return this.floorsService.updateFloor(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  deleteFloor(@Param('id') id: string) {
    return this.floorsService.deleteFloor(id);
  }
}
