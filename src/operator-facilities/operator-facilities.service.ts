
import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { OperatorFacility } from './entities/operator-facility.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Facility } from '../facilities/entities/facility.entity.js';

import { AssignFacilityDto } from './dto/assign-facility.dto.js';
import { UserRole } from '../users/enums/user-role.enum.js';

@Injectable()
export class OperatorFacilitiesService {
  constructor(
    @InjectRepository(OperatorFacility)
    private readonly assignmentRepository: Repository<OperatorFacility>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Facility)
    private readonly facilityRepository: Repository<Facility>,
  ) {}

  // Assign a facility to an operator
  async assignFacility(dto: AssignFacilityDto): Promise<OperatorFacility> {
    const operator = await this.userRepository.findOne({
      where: { id: dto.operatorId },
    });

    if (!operator || operator.role !== UserRole.OPERATOR) {
      throw new NotFoundException('Operator not found');
    }

    if (!operator.isActive) {
      throw new BadRequestException('Cannot assign a facility to an inactive operator');
    }

    const facility = await this.facilityRepository.findOne({
      where: { id: dto.facilityId },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    if (!facility.isActive) {
      throw new BadRequestException('Cannot assign an inactive facility');
    }

    const existingAssignment = await this.assignmentRepository.findOne({
      where: {
        operatorId: dto.operatorId,
        facilityId: dto.facilityId,
      },
    });

    if (existingAssignment) {
      throw new ConflictException('Operator is already assigned to this facility');
    }

    const assignment = this.assignmentRepository.create(dto);

    return this.assignmentRepository.save(assignment);
  }

  // Get all operator-facility assignments
  async getAllAssignments(): Promise<OperatorFacility[]> {
    return this.assignmentRepository.find({
      relations: {
        operator: true,
        facility: true,
      },
      order: {
        assignedAt: 'DESC',
      },
    });
  }

  // Get all facilities assigned to a specific operator
  async getAssignmentsByOperator(
    operatorId: string,
  ): Promise<OperatorFacility[]> {
    const operator = await this.userRepository.findOne({
      where: { id: operatorId, role: UserRole.OPERATOR },
    });

    if (!operator) {
      throw new NotFoundException('Operator not found');
    }

    return this.assignmentRepository.find({
      where: { operatorId },
      relations: {
        facility: true,
      },
      order: {
        assignedAt: 'DESC',
      },
    });
  }

  // Remove an assignment
  async removeAssignment(id: string): Promise<{ message: string }> {
    const assignment = await this.assignmentRepository.findOne({
      where: { id },
    });

    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }

    await this.assignmentRepository.remove(assignment);

    return { message: 'Facility assignment removed successfully' };
  }
}
