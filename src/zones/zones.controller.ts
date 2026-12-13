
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

import { ZonesService } from './zones.service.js';
import { CreateZoneDto } from './dto/create-zone.dto.js';
import { UpdateZoneDto } from './dto/update-zone.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/role.guard.js';
import { Roles } from '../auth/decorator/roles.decorator.js';
import { UserRole } from '../users/enums/user-role.enum.js';

@Controller('zones')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ZonesController {
  constructor(private readonly zonesService: ZonesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  createZone(@Body() dto: CreateZoneDto) {
    return this.zonesService.createZone(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  getAllZones() {
    return this.zonesService.getAllZones();
  }

  @Get('floor/:floorId')
  @Roles(UserRole.ADMIN)
  getZonesByFloor(@Param('floorId') floorId: string) {
    return this.zonesService.getZonesByFloor(floorId);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  getZoneById(@Param('id') id: string) {
    return this.zonesService.getZoneById(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  updateZone(
    @Param('id') id: string,
    @Body() dto: UpdateZoneDto,
  ) {
    return this.zonesService.updateZone(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  deleteZone(@Param('id') id: string) {
    return this.zonesService.deleteZone(id);
  }
}
