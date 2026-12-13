
import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Zone } from './entities/zone.entity.js';
import { Floor } from '../floors/entities/floor.entities.js';

import { CreateZoneDto } from './dto/create-zone.dto.js';
import { UpdateZoneDto } from './dto/update-zone.dto.js';

@Injectable()
export class ZonesService {
  constructor(
    @InjectRepository(Zone)
    private readonly zoneRepository: Repository<Zone>,

    @InjectRepository(Floor)
    private readonly floorRepository: Repository<Floor>,

    private readonly dataSource: DataSource,
  ) {}

  async createZone(dto: CreateZoneDto): Promise<Zone> {
    const floor = await this.floorRepository.findOne({
      where: { id: dto.floorId },
    });

    if (!floor) {
      throw new NotFoundException('Floor not found');
    }

    const existingZone = await this.zoneRepository.findOne({
      where: {
        floorId: dto.floorId,
        zoneCode: dto.zoneCode,
      },
    });

    if (existingZone) {
      throw new ConflictException(
        'Zone code already exists on this floor',
      );
    }

    const zone = this.zoneRepository.create(dto);

    return this.zoneRepository.save(zone);
  }

  async getAllZones(): Promise<Zone[]> {
    return this.zoneRepository.find({
      relations: { floor: true },
      order: { createdAt: 'DESC' },
    });
  }

  async getZonesByFloor(floorId: string): Promise<Zone[]> {
    const floor = await this.floorRepository.findOne({
      where: { id: floorId },
    });

    if (!floor) {
      throw new NotFoundException('Floor not found');
    }

    return this.zoneRepository.find({
      where: { floorId },
      order: { zoneCode: 'ASC' },
    });
  }

  async getZoneById(id: string): Promise<Zone> {
    const zone = await this.zoneRepository.findOne({
      where: { id },
      relations: { floor: true },
    });

    if (!zone) {
      throw new NotFoundException('Zone not found');
    }

    return zone;
  }

  async updateZone(
    id: string,
    dto: UpdateZoneDto,
  ): Promise<Zone> {
    const zone = await this.zoneRepository.findOne({
      where: { id },
    });

    if (!zone) {
      throw new NotFoundException('Zone not found');
    }

    if (
      dto.zoneCode &&
      dto.zoneCode !== zone.zoneCode
    ) {
      const existingZone = await this.zoneRepository.findOne({
        where: {
          floorId: zone.floorId,
          zoneCode: dto.zoneCode,
        },
      });

      if (existingZone) {
        throw new ConflictException(
          'Zone code already exists on this floor',
        );
      }
    }

    Object.assign(zone, dto);

    return this.zoneRepository.save(zone);
  }

  async deleteZone(id: string): Promise<{ message: string }> {
    const zone = await this.zoneRepository.findOne({
      where: { id },
    });

    if (!zone) {
      throw new NotFoundException('Zone not found');
    }

    const result = await this.dataSource.query(
      `SELECT EXISTS (
        SELECT 1 FROM parking_slots
        WHERE zone_id = $1
      ) AS "hasSlots"`,
      [id],
    );

    if (result[0].hasSlots) {
      throw new BadRequestException(
        'Cannot delete zone because it contains parking slots',
      );
    }

    await this.zoneRepository.remove(zone);

    return { message: 'Zone deleted successfully' };
  }
}
