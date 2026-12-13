
import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { randomBytes } from 'node:crypto';

import {
  Reservation,
  ReservationStatus,
} from './entities/reservation.entity.js';

import { Customer } from '../customers/entities/customer.entity.js';
import { Vehicle } from '../vehicles/entities/vehicle.entity.js';
import { Facility } from '../facilities/entities/facility.entity.js';
import { ParkingSlot, SlotOperationalStatus } from '../parking-slots/entities/parking-slot.entity.js';
import { SlotVehicleType } from '../parking-slots/entities/slot-vehicle-type.entity.js';

import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { CancelReservationDto } from './dto/cancel-reservation.dto.js';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,

    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,

    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,

    @InjectRepository(Facility)
    private readonly facilityRepository: Repository<Facility>,

    @InjectRepository(ParkingSlot)
    private readonly slotRepository: Repository<ParkingSlot>,

    @InjectRepository(SlotVehicleType)
    private readonly slotVehicleTypeRepository: Repository<SlotVehicleType>,

    private readonly dataSource: DataSource,
  ) {}

  // Generate a unique booking reference
  private generateBookingReference(): string {
    return `RES-${Date.now()}-${randomBytes(3).toString('hex').toUpperCase()}`;
  }

  // Create a reservation
  async createReservation(
    dto: CreateReservationDto,
    createdBy: string,
  ): Promise<Reservation> {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);

    if (
      Number.isNaN(startTime.getTime()) ||
      Number.isNaN(endTime.getTime()) ||
      startTime >= endTime ||
      startTime <= new Date()
    ) {
      throw new BadRequestException(
        'Reservation must have a valid future start time and end time after start time',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      // Lock the slot so simultaneous bookings cannot pass availability checks
      const slotRepo = manager.getRepository(ParkingSlot);

      const lockedSlot = await slotRepo.findOne({
        where: { id: dto.slotId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!lockedSlot) {
        throw new NotFoundException('Parking slot not found');
      }

      const slot = await slotRepo.findOne({
        where: { id: dto.slotId },
        relations: {
          zone: {
            floor: {
              facility: true,
            },
          },
          vehicleTypes: true,
        },
      });

      if (!slot) {
        throw new NotFoundException('Parking slot not found');
      }

      if (slot.operationalStatus !== SlotOperationalStatus.ACTIVE) {
        throw new BadRequestException('Parking slot is not operational');
      }

      if (slot.zone.floor.facility.id !== dto.facilityId) {
        throw new BadRequestException(
          'Parking slot does not belong to the selected facility',
        );
      }

      if (!slot.zone.floor.facility.isActive) {
        throw new BadRequestException('Facility is inactive');
      }

      const customer = await manager.getRepository(Customer).findOne({
        where: { id: dto.customerId },
      });

      if (!customer) {
        throw new NotFoundException('Customer not found');
      }

      const vehicle = await manager.getRepository(Vehicle).findOne({
        where: {
          id: dto.vehicleId,
          customerId: dto.customerId,
        },
      });

      if (!vehicle) {
        throw new NotFoundException(
          'Vehicle not found or does not belong to this customer',
        );
      }

      const compatibleVehicleType = slot.vehicleTypes.some(
        (item) => item.vehicleType === vehicle.vehicleType,
      );

      if (!compatibleVehicleType) {
        throw new BadRequestException(
          'Parking slot does not support this vehicle type',
        );
      }

      // Check for overlapping reservations
      const overlappingReservation = await manager
        .getRepository(Reservation)
        .createQueryBuilder('reservation')
        .where('reservation.slotId = :slotId', { slotId: dto.slotId })
        .andWhere('reservation.startTime < :endTime', { endTime })
        .andWhere('reservation.endTime > :startTime', { startTime })
        .andWhere('reservation.reservationStatus IN (:...statuses)', {
          statuses: [
            ReservationStatus.PENDING,
            ReservationStatus.CONFIRMED,
            ReservationStatus.CHECKED_IN,
          ],
        })
        .getOne();

      if (overlappingReservation) {
        throw new ConflictException(
          'Parking slot is already reserved during this time',
        );
      }

      const reservationRepo = manager.getRepository(Reservation);

      const reservation = reservationRepo.create({
        bookingReference: this.generateBookingReference(),
        customerId: dto.customerId,
        vehicleId: dto.vehicleId,
        facilityId: dto.facilityId,
        slotId: dto.slotId,
        startTime,
        endTime,
        reservationStatus: ReservationStatus.PENDING,

        // Pricing will be connected when we implement Pricing Management.
        estimatedAmount: 0,

        createdBy,
      });

      return reservationRepo.save(reservation);
    });
  }

  // Get all reservations
  async getAllReservations(): Promise<Reservation[]> {
    return this.reservationRepository.find({
      relations: {
        customer: true,
        vehicle: true,
        facility: true,
        slot: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  // Get reservations by customer
  async getReservationsByCustomer(
    customerId: string,
  ): Promise<Reservation[]> {
    const customer = await this.customerRepository.findOne({
      where: { id: customerId },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return this.reservationRepository.find({
      where: { customerId },
      relations: {
        vehicle: true,
        facility: true,
        slot: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  // Get reservation by ID
  async getReservationById(id: string): Promise<Reservation> {
    const reservation = await this.reservationRepository.findOne({
      where: { id },
      relations: {
        customer: true,
        vehicle: true,
        facility: true,
        slot: true,
      },
    });

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    return reservation;
  }

  // Confirm a reservation
  async confirmReservation(id: string): Promise<Reservation> {
    return this.dataSource.transaction(async (manager) => {
      const reservationRepo = manager.getRepository(Reservation);

      const reservation = await reservationRepo.findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!reservation) {
        throw new NotFoundException('Reservation not found');
      }

      if (reservation.reservationStatus !== ReservationStatus.PENDING) {
        throw new BadRequestException(
          'Only pending reservations can be confirmed',
        );
      }

      reservation.reservationStatus = ReservationStatus.CONFIRMED;

      await reservationRepo.save(reservation);

      return this.getReservationById(id);
    });
  }

  // Cancel a reservation
  async cancelReservation(
    id: string,
    dto: CancelReservationDto,
  ): Promise<Reservation> {
    return this.dataSource.transaction(async (manager) => {
      const reservationRepo = manager.getRepository(Reservation);

      const reservation = await reservationRepo.findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!reservation) {
        throw new NotFoundException('Reservation not found');
      }

      if (
        ![
          ReservationStatus.PENDING,
          ReservationStatus.CONFIRMED,
        ].includes(reservation.reservationStatus)
      ) {
        throw new BadRequestException(
          'This reservation cannot be cancelled',
        );
      }

      reservation.reservationStatus = ReservationStatus.CANCELLED;
      reservation.cancellationReason = dto.reason;

      await reservationRepo.save(reservation);

      return this.getReservationById(id);
    });
  }
}
