import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { FacilitiesService } from './facilities.service.js';
import { CreateFacilityDto } from './dto/create-facility.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/role.guard.js';
import { Roles } from '../auth/decorator/roles.decorator.js';
import { UserRole } from '../users/enums/user-role.enum.js';
import { UpdateFacilityDto } from './dto/update-facility.dto.js';

@Controller('facilities')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FacilitiesController {
  constructor(
    private readonly facilitiesService: FacilitiesService,
  ) {}

  @Post()
  @Roles(UserRole.ADMIN)
  createFacility(@Body() dto: CreateFacilityDto) {
    return this.facilitiesService.createFacility(dto);
  }
  @Get()
@Roles(UserRole.ADMIN)
getAllFacilities() {
  return this.facilitiesService.getAllFacilities();
}
@Get(':id')
@Roles(UserRole.ADMIN)
getFacilityById(@Param('id') id: string) {
  return this.facilitiesService.getFacilityById(id);
}
@Patch(':id')
@Roles(UserRole.ADMIN)
updateFacility(
  @Param('id') id: string,
  @Body() dto: UpdateFacilityDto,
) {
  return this.facilitiesService.updateFacility(id, dto);
}
@Patch(':id/status')
@Roles(UserRole.ADMIN)
updateFacilityStatus(
  @Param('id') id: string,
  @Body('isActive') isActive: boolean,
) {
  return this.facilitiesService.updateFacilityStatus(id, isActive);
}
}