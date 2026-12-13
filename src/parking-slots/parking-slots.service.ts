
import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { ParkingSlot } from './entities/parking-slot.entity.js';
import { SlotVehicleType } from './entities/slot-vehicle-type.entity.js';
import { Zone } from '../zones/entities/zone.entity.js';

import { CreateParkingSlotDto } from './dto/create-parking-slot.dto.js';
import { UpdateParkingSlotDto } from './dto/update-parking-slot.dto.js';
import { VehicleType } from './entities/slot-vehicle-type.entity.js';

@Injectable()
export class ParkingSlotsService {
  constructor(
    @InjectRepository(ParkingSlot)
    private readonly slotRepository: Repository<ParkingSlot>,

    @InjectRepository(SlotVehicleType)
    private readonly vehicleTypeRepository: Repository<SlotVehicleType>,

    @InjectRepository(Zone)
    private readonly zoneRepository: Repository<Zone>,

    private readonly dataSource: DataSource,
  ) {}

  // Create a slot with its supported vehicle types
  async createSlot(dto: CreateParkingSlotDto): Promise<ParkingSlot> {
    const zone = await this.zoneRepository.findOne({
      where: { id: dto.zoneId },
    });

    if (!zone) {
      throw new NotFoundException('Zone not found');
    }

    const existingSlot = await this.slotRepository.findOne({
      where: {
        zoneId: dto.zoneId,
        slotNumber: dto.slotNumber,
      },
    });

    if (existingSlot) {
      throw new ConflictException(
        'Slot number already exists in this zone',
      );
    }

    const savedSlot = await this.dataSource.transaction(
      async (manager) => {
        const slotRepo = manager.getRepository(ParkingSlot);
        const vehicleTypeRepo = manager.getRepository(SlotVehicleType);

        const slot = slotRepo.create({
          zoneId: dto.zoneId,
          slotNumber: dto.slotNumber,
          hasEvCharger: dto.hasEvCharger ?? false,
        });

        const saved = await slotRepo.save(slot);

        const vehicleTypes = dto.vehicleTypes.map((vehicleType) =>
          vehicleTypeRepo.create({
            slotId: saved.id,
            vehicleType,
          }),
        );

        await vehicleTypeRepo.save(vehicleTypes);

        return saved;
      },
    );

    return this.getSlotById(savedSlot.id);
  }

  // Get all slots
  async getAllSlots(): Promise<ParkingSlot[]> {
    return this.slotRepository.find({
      relations: {
        zone: true,
        vehicleTypes: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // Get slots belonging to a zone
  async getSlotsByZone(zoneId: string): Promise<ParkingSlot[]> {
    const zone = await this.zoneRepository.findOne({
      where: { id: zoneId },
    });

    if (!zone) {
      throw new NotFoundException('Zone not found');
    }

    return this.slotRepository.find({
      where: { zoneId },
      relations: {
        vehicleTypes: true,
      },
      order: {
        slotNumber: 'ASC',
      },
    });
  }

  // Get a single slot
  async getSlotById(id: string): Promise<ParkingSlot> {
    const slot = await this.slotRepository.findOne({
      where: { id },
      relations: {
        zone: true,
        vehicleTypes: true,
      },
    });

    if (!slot) {
      throw new NotFoundException('Parking slot not found');
    }

    return slot;
  }

  // Update slot details and operational status
  async updateSlot(
    id: string,
    dto: UpdateParkingSlotDto,
  ): Promise<ParkingSlot> {
    const slot = await this.slotRepository.findOne({
      where: { id },
    });

    if (!slot) {
      throw new NotFoundException('Parking slot not found');
    }

    if (
      dto.slotNumber &&
      dto.slotNumber !== slot.slotNumber
    ) {
      const existingSlot = await this.slotRepository.findOne({
        where: {
          zoneId: slot.zoneId,
          slotNumber: dto.slotNumber,
        },
      });

      if (existingSlot) {
        throw new ConflictException(
          'Slot number already exists in this zone',
        );
      }
    }

    Object.assign(slot, dto);

    await this.slotRepository.save(slot);

    return this.getSlotById(id);
  }

  // Replace supported vehicle types
  async updateVehicleTypes(
    id: string,
    vehicleTypes: VehicleType[],
  ): Promise<ParkingSlot> {
    const slot = await this.slotRepository.findOne({
      where: { id },
    });

    if (!slot) {
      throw new NotFoundException('Parking slot not found');
    }

    await this.dataSource.transaction(async (manager) => {
      const vehicleTypeRepo = manager.getRepository(SlotVehicleType);

      await vehicleTypeRepo.delete({ slotId: id });

      const newTypes = vehicleTypes.map((vehicleType) =>
        vehicleTypeRepo.create({
          slotId: id,
          vehicleType,
        }),
      );

      await vehicleTypeRepo.save(newTypes);
    });

    return this.getSlotById(id);
  }
}
