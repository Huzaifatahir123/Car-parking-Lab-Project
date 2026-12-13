
import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Vehicle } from './entities/vehicle.entity.js';
import { Customer } from '../customers/entities/customer.entity.js';

import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,

    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  // Register a vehicle
  async createVehicle(dto: CreateVehicleDto): Promise<Vehicle> {
    const customer = await this.customerRepository.findOne({
      where: { id: dto.customerId },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const existingVehicle = await this.vehicleRepository
      .createQueryBuilder('vehicle')
      .where(
        'UPPER(vehicle.registrationNumber) = UPPER(:registrationNumber)',
        { registrationNumber: dto.registrationNumber.trim() },
      )
      .getOne();

    if (existingVehicle) {
      throw new ConflictException(
        'Vehicle registration number already exists',
      );
    }

    const vehicle = this.vehicleRepository.create({
      ...dto,
      registrationNumber: dto.registrationNumber.trim(),
    });

    try {
      return await this.vehicleRepository.save(vehicle);
    } catch (error:any) {
      if (error.code === '23505') {
        throw new ConflictException(
          'Vehicle registration number already exists',
        );
      }
      throw error;
    }
  }

  // Get all vehicles with optional registration number search
  async getAllVehicles(search?: string): Promise<Vehicle[]> {
    const query = this.vehicleRepository
      .createQueryBuilder('vehicle')
      .leftJoinAndSelect('vehicle.customer', 'customer')
      .orderBy('vehicle.createdAt', 'DESC');

    if (search) {
      query.where(
        'UPPER(vehicle.registrationNumber) LIKE UPPER(:search)',
        { search: `%${search.trim()}%` },
      );
    }

    return query.getMany();
  }

  // Get vehicles belonging to a customer
  async getVehiclesByCustomer(customerId: string): Promise<Vehicle[]> {
    const customer = await this.customerRepository.findOne({
      where: { id: customerId },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return this.vehicleRepository.find({
      where: { customerId },
      order: { createdAt: 'DESC' },
    });
  }

  // Get one vehicle
  async getVehicleById(id: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findOne({
      where: { id },
      relations: { customer: true },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    return vehicle;
  }

  // Update vehicle information
  async updateVehicle(
    id: string,
    dto: UpdateVehicleDto,
  ): Promise<Vehicle> {
    const vehicle = await this.getVehicleById(id);

    if (
      dto.registrationNumber &&
      dto.registrationNumber.trim().toUpperCase() !==
        vehicle.registrationNumber.toUpperCase()
    ) {
      const existingVehicle = await this.vehicleRepository
        .createQueryBuilder('vehicle')
        .where(
          'UPPER(vehicle.registrationNumber) = UPPER(:registrationNumber)',
          { registrationNumber: dto.registrationNumber.trim() },
        )
        .getOne();

      if (existingVehicle) {
        throw new ConflictException(
          'Vehicle registration number already exists',
        );
      }
    }

    Object.assign(vehicle, dto);

    if (dto.registrationNumber) {
      vehicle.registrationNumber = dto.registrationNumber.trim();
    }

    try {
      await this.vehicleRepository.save(vehicle);
    } catch (error:any) {
      if (error.code === '23505') {
        throw new ConflictException(
          'Vehicle registration number already exists',
        );
      }
      throw error;
    }

    return this.getVehicleById(id);
  }
}
