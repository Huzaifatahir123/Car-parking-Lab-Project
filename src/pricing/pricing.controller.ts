
import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';

import { PricingService } from './pricing.service.js';

import { CreatePricingRuleDto } from './dto/create-pricing-rule.dto.js';
import { UpdatePricingRuleDto } from './dto/update-pricing-rule.dto.js';
import { UpdatePricingStatusDto } from './dto/update-pricing-status.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/role.guard.js';
import { Roles } from '../auth/decorator/roles.decorator.js';
import { UserRole } from '../users/enums/user-role.enum.js';

@Controller('pricing')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class PricingController {
  constructor(private readonly pricingService: PricingService) {}

  @Post()
  create(@Body() dto: CreatePricingRuleDto) {
    return this.pricingService.create(dto);
  }

  @Get()
  getAll() {
    return this.pricingService.getAll();
  }

  @Get('facility/:facilityId')
  getByFacility(@Param('facilityId') facilityId: string) {
    return this.pricingService.getByFacility(facilityId);
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.pricingService.getById(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePricingRuleDto,
  ) {
    return this.pricingService.update(id, dto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdatePricingStatusDto,
  ) {
    return this.pricingService.updateStatus(id, dto.isActive);
  }
}
