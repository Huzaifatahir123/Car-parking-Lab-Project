
import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';

import { OperatorFacilitiesService } from './operator-facilities.service.js';
import { AssignFacilityDto } from './dto/assign-facility.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/role.guard.js';
import { Roles } from '../auth/decorator/roles.decorator.js';
import { UserRole } from '../users/enums/user-role.enum.js';

@Controller('operator-facilities')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class OperatorFacilitiesController {
  constructor(
    private readonly operatorFacilitiesService: OperatorFacilitiesService,
  ) {}

  @Post()
  assignFacility(@Body() dto: AssignFacilityDto) {
    return this.operatorFacilitiesService.assignFacility(dto);
  }

  @Get()
  getAllAssignments() {
    return this.operatorFacilitiesService.getAllAssignments();
  }

  @Get('operator/:operatorId')
  getAssignmentsByOperator(@Param('operatorId') operatorId: string) {
    return this.operatorFacilitiesService.getAssignmentsByOperator(operatorId);
  }

  @Delete(':id')
  removeAssignment(@Param('id') id: string) {
    return this.operatorFacilitiesService.removeAssignment(id);
  }
}
