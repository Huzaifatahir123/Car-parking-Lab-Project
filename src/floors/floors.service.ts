
import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Floor } from './entities/floor.entities.js';
import { Facility } from '../facilities/entities/facility.entity.js';

import { CreateFloorDto } from './dto/create-floor.dto.js';
import { UpdateFloorDto } from './dto/update-floor.dto.js';

@Injectable()
export class FloorsService {
  constructor(
    @InjectRepository(Floor)
    private readonly floorRepository: Repository<Floor>,

    @InjectRepository(Facility)
    private readonly facilityRepository: Repository<Facility>,
  ) {}

  async createFloor(dto: CreateFloorDto): Promise<Floor> {
    const facility = await this.facilityRepository.findOne({
      where: { id: dto.facilityId },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    if (!facility.isActive) {
      throw new BadRequestException('Cannot add floors to an inactive facility');
    }

    const existingFloor = await this.floorRepository.findOne({
      where: {
        facilityId: dto.facilityId,
        floorNumber: dto.floorNumber,
      },
    });

    if (existingFloor) {
      throw new ConflictException(
        'Floor number already exists in this facility',
      );
    }

    const floor = this.floorRepository.create(dto);

    return this.floorRepository.save(floor);
  }

  async getAllFloors(): Promise<Floor[]> {
    return this.floorRepository.find({
      relations: { facility: true },
      order: { createdAt: 'DESC' },
    });
  }

  async getFloorsByFacility(facilityId: string): Promise<Floor[]> {
    const facility = await this.facilityRepository.findOne({
      where: { id: facilityId },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    return this.floorRepository.find({
      where: { facilityId },
      order: { floorNumber: 'ASC' },
    });
  }

  async getFloorById(id: string): Promise<Floor> {
    const floor = await this.floorRepository.findOne({
      where: { id },
      relations: { facility: true },
    });

    if (!floor) {
      throw new NotFoundException('Floor not found');
    }

    return floor;
  }

  async updateFloor(id: string, dto: UpdateFloorDto): Promise<Floor> {
    const floor = await this.floorRepository.findOne({
      where: { id },
    });

    if (!floor) {
      throw new NotFoundException('Floor not found');
    }

    if (
      dto.floorNumber !== undefined &&
      dto.floorNumber !== floor.floorNumber
    ) {
      const existingFloor = await this.floorRepository.findOne({
        where: {
          facilityId: floor.facilityId,
          floorNumber: dto.floorNumber,
        },
      });

      if (existingFloor) {
        throw new ConflictException(
          'Floor number already exists in this facility',
        );
      }
    }

    Object.assign(floor, dto);

    return this.floorRepository.save(floor);
  }

  async deleteFloor(id: string): Promise<{ message: string }> {
    const floor = await this.floorRepository.findOne({
      where: { id },
    });

    if (!floor) {
      throw new NotFoundException('Floor not found');
    }

    const hasZones = await this.floorRepository.manager
      .getRepository('zones')
      .createQueryBuilder('zone')
      .where('zone.floor_id = :floorId', { floorId: id })
      .getExists();

    if (hasZones) {
      throw new BadRequestException(
        'Cannot delete floor because it contains zones',
      );
    }

    await this.floorRepository.remove(floor);

    return { message: 'Floor deleted successfully' };
  }
}
