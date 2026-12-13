import {
  Injectable,
   NotFoundException,
  ConflictException,
  
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Facility } from './entities/facility.entity.js';
import { CreateFacilityDto } from './dto/create-facility.dto.js';
import { UpdateFacilityDto } from './dto/update-facility.dto.js';

@Injectable()
export class FacilitiesService {
  constructor(
    @InjectRepository(Facility)
    private readonly facilityRepository: Repository<Facility>,
  ) {}

  async createFacility(dto: CreateFacilityDto): Promise<Facility> {
    const existingFacility = await this.facilityRepository.findOne({
      where: { name: dto.name },
    });

    if (existingFacility) {
      throw new ConflictException('Facility name already exists');
    }

    const facility = this.facilityRepository.create(dto);

    return this.facilityRepository.save(facility);
  }
  async getAllFacilities(): Promise<Facility[]> {
  return this.facilityRepository.find({
    order: {
      createdAt: 'DESC',
    },
  });
}
async getFacilityById(id: string): Promise<Facility> {
  const facility = await this.facilityRepository.findOne({
    where: { id },
  });

  if (!facility) {
    throw new NotFoundException('Facility not found');
  }

  return facility;
}
async updateFacility(
  id: string,
  dto: UpdateFacilityDto,
): Promise<Facility> {
  const facility = await this.facilityRepository.findOne({
    where: { id },
  });

  if (!facility) {
    throw new NotFoundException('Facility not found');
  }

  if (dto.name && dto.name !== facility.name) {
    const existingFacility = await this.facilityRepository.findOne({
      where: { name: dto.name },
    });

    if (existingFacility) {
      throw new ConflictException('Facility name already exists');
    }
  }

  Object.assign(facility, dto);

  return this.facilityRepository.save(facility);
}
async updateFacilityStatus(
  id: string,
  isActive: boolean,
): Promise<Facility> {
  const facility = await this.facilityRepository.findOne({
    where: { id },
  });

  if (!facility) {
    throw new NotFoundException('Facility not found');
  }

  facility.isActive = isActive;

  return this.facilityRepository.save(facility);
}
}