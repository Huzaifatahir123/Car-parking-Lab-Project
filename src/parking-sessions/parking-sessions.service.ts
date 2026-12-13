
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import {
  ParkingSession,
  ParkingSessionStatus,
} from './entities/parking-session.entity.js';
import { PricingRule } from '../pricing/entities/pricing-rule.entity.js';
import { VehicleType } from '../vehicles/entities/vehicle.entity.js';
import { Reservation, ReservationStatus } from '../reservations/entities/reservation.entity.js';
import { Customer } from '../customers/entities/customer.entity.js';
import { Vehicle } from '../vehicles/entities/vehicle.entity.js';
import { ParkingSlot, SlotOperationalStatus } from '../parking-slots/entities/parking-slot.entity.js';

import { CheckInDto } from './dto/check-in.dto.js';

@Injectable()
export class ParkingSessionsService {
  constructor(
    @InjectRepository(ParkingSession)
    private readonly sessionRepository: Repository<ParkingSession>,

    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,

    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,

    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,

    @InjectRepository(ParkingSlot)
    private readonly slotRepository: Repository<ParkingSlot>,

    private readonly dataSource: DataSource,
  ) {}

  async checkIn(dto: CheckInDto, operatorId: string): Promise<ParkingSession> {
    return this.dataSource.transaction(async (manager) => {
      const slotRepo = manager.getRepository(ParkingSlot);
      const sessionRepo = manager.getRepository(ParkingSession);
      const reservationRepo = manager.getRepository(Reservation);

      // Lock the selected slot.
      const slot = await slotRepo.findOne({
        where: { id: dto.slotId },
        lock: { mode: 'pessimistic_write' },
        relations: { zone: { floor: { facility: true } }, vehicleTypes: true },
      });

      if (!slot) {
        throw new NotFoundException('Parking slot not found');
      }

      if (slot.operationalStatus !== SlotOperationalStatus.ACTIVE) {
        throw new BadRequestException('Parking slot is not operational');
      }

      if (slot.zone.floor.facility.id !== dto.facilityId ||
          !slot.zone.floor.facility.isActive) {
        throw new BadRequestException('Invalid or inactive facility for this slot');
      }

      // Validate customer.
      const customer = await manager.getRepository(Customer).findOne({
        where: { id: dto.customerId },
      });

      if (!customer) {
        throw new NotFoundException('Customer not found');
      }

      // Validate vehicle belongs to customer.
      const vehicle = await manager.getRepository(Vehicle).findOne({
        where: {
          id: dto.vehicleId,
          customerId: dto.customerId,
        },
      });

      if (!vehicle) {
        throw new NotFoundException('Vehicle not found for this customer');
      }

      // Validate slot supports vehicle type.
      const compatible = slot.vehicleTypes.some(
        (item) => item.vehicleType === vehicle.vehicleType,
      );

      if (!compatible) {
        throw new BadRequestException(
          'This slot does not support the selected vehicle type',
        );
      }

      // Prevent another active session for this slot.
      const activeSession = await sessionRepo.findOne({
        where: {
          slotId: dto.slotId,
          status: ParkingSessionStatus.ACTIVE,
        },
      });

      if (activeSession) {
        throw new ConflictException('This parking slot is already occupied');
      }

      // Prevent the same vehicle from having another active session.
      const vehicleSession = await sessionRepo.findOne({
        where: {
          vehicleId: dto.vehicleId,
          status: ParkingSessionStatus.ACTIVE,
        },
      });

      if (vehicleSession) {
        throw new ConflictException('This vehicle already has an active parking session');
      }

      let reservation: Reservation | null = null;

      if (dto.reservationId) {
        reservation = await reservationRepo.findOne({
          where: { id: dto.reservationId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!reservation) {
          throw new NotFoundException('Reservation not found');
        }

        if (reservation.reservationStatus !== ReservationStatus.CONFIRMED) {
          throw new BadRequestException('Only confirmed reservations can be checked in');
        }

        if (
          reservation.customerId !== dto.customerId ||
          reservation.vehicleId !== dto.vehicleId ||
          reservation.facilityId !== dto.facilityId ||
          reservation.slotId !== dto.slotId
        ) {
          throw new BadRequestException('Details do not match the reservation');
        }

        const now = new Date();

        if (now < reservation.startTime || now >= reservation.endTime) {
          throw new BadRequestException('This reservation is not within its valid time window');
        }

        reservation.reservationStatus = ReservationStatus.CHECKED_IN;
        await reservationRepo.save(reservation);
      } else {
        // A walk-in cannot use a slot reserved at the current time.
        const currentReservation = await reservationRepo
          .createQueryBuilder('reservation')
          .where('reservation.slotId = :slotId', { slotId: dto.slotId })
          .andWhere('reservation.startTime <= NOW()')
          .andWhere('reservation.endTime > NOW()')
          .andWhere('reservation.reservationStatus IN (:...statuses)', {
            statuses: [
              ReservationStatus.PENDING,
              ReservationStatus.CONFIRMED,
              ReservationStatus.CHECKED_IN,
            ],
          })
          .getOne();

        if (currentReservation) {
          throw new ConflictException('This slot is reserved at the current time');
        }
      }

      const session = sessionRepo.create({
        reservationId: reservation?.id ?? null,
        customerId: dto.customerId,
        vehicleId: dto.vehicleId,
        facilityId: dto.facilityId,
        slotId: dto.slotId,
        checkIn: new Date(),
        checkOut: null,
        status: ParkingSessionStatus.ACTIVE,
        pricingSnapshot: null,
        totalAmount: null,
        checkInOperator: operatorId,
        checkOutOperator: null,
      });

      await sessionRepo.save(session);

      return sessionRepo.findOneOrFail({
        where: { id: session.id },
        relations: {
          customer: true,
          vehicle: true,
          facility: true,
          slot: true,
        },
      });
    });
  }

  async getActiveSessions(): Promise<ParkingSession[]> {
    return this.sessionRepository.find({
      where: { status: ParkingSessionStatus.ACTIVE },
      relations: {
        customer: true,
        vehicle: true,
        facility: true,
        slot: true,
      },
      order: { checkIn: 'DESC' },
    });
  }

  async getSessionById(id: string): Promise<ParkingSession> {
    const session = await this.sessionRepository.findOne({
      where: { id },
      relations: {
        customer: true,
        vehicle: true,
        facility: true,
        slot: true,
      },
    });

    if (!session) {
      throw new NotFoundException('Parking session not found');
    }

    return session;
  }

async checkOut(sessionId: string, operatorId: string): Promise<ParkingSession> {
  return this.dataSource.transaction(async (manager) => {
    const sessionRepo = manager.getRepository(ParkingSession);
    const pricingRepo = manager.getRepository(PricingRule);
    const reservationRepo = manager.getRepository(Reservation);

    // Lock the session to prevent duplicate checkout.
    const session = await sessionRepo.findOne({
      where: { id: sessionId },
      lock: { mode: 'pessimistic_write' },
    });

    if (!session) {
      throw new NotFoundException('Parking session not found');
    }

    if (session.status !== ParkingSessionStatus.ACTIVE) {
      throw new BadRequestException('This parking session is already completed');
    }

    const checkOut = new Date();

    if (checkOut <= session.checkIn) {
      throw new BadRequestException('Invalid checkout time');
    }

    // Find the pricing rule applicable at check-in.
    const pricingRule = await pricingRepo
      .createQueryBuilder('rule')
      .where('rule.facilityId = :facilityId', {
        facilityId: session.facilityId,
      })
      .andWhere('rule.vehicleType = :vehicleType', {
        vehicleType: (
          await manager.getRepository(Vehicle).findOneByOrFail({
            id: session.vehicleId,
          })
        ).vehicleType,
      })
      .andWhere('rule.isActive = true')
      .andWhere('rule.effectiveFrom <= :checkIn', {
        checkIn: session.checkIn,
      })
      .andWhere(
        '(rule.effectiveUntil IS NULL OR rule.effectiveUntil > :checkIn)',
        { checkIn: session.checkIn },
      )
      .orderBy('rule.effectiveFrom', 'DESC')
      .getOne();

    if (!pricingRule) {
      throw new BadRequestException(
        'No applicable active pricing rule found for this parking session',
      );
    }

    // Calculate billable time after the grace period.
    const durationMinutes = Math.ceil(
      (checkOut.getTime() - session.checkIn.getTime()) / 60000,
    );

    const billableMinutes = Math.max(
      0,
      durationMinutes - pricingRule.gracePeriodMinutes,
    );

    const totalHours = Math.ceil(billableMinutes / 60);

    const hourlyRate = Number(pricingRule.hourlyRate);
    const dailyCap = pricingRule.dailyCap !== null
      ? Number(pricingRule.dailyCap)
      : null;

    // Apply daily cap to each 24-hour period.
    let totalAmount: number;

    if (dailyCap === null) {
      totalAmount = totalHours * hourlyRate;
    } else {
      const fullDays = Math.floor(totalHours / 24);
      const remainingHours = totalHours % 24;

      totalAmount =
        fullDays * dailyCap +
        Math.min(remainingHours * hourlyRate, dailyCap);
    }

    // Save checkout and pricing snapshot.
    session.checkOut = checkOut;
    session.status = ParkingSessionStatus.COMPLETED;
    session.totalAmount = totalAmount.toFixed(2);
    session.checkOutOperator = operatorId;

    session.pricingSnapshot = {
      hourlyRate,
      dailyCap,
      gracePeriodMinutes: pricingRule.gracePeriodMinutes,
      durationMinutes,
      billableMinutes,
      chargedHours: totalHours,
      calculatedAmount: totalAmount.toFixed(2),
      pricingRuleId: pricingRule.id,
    };

    await sessionRepo.save(session);

    // Complete the linked reservation, if applicable.
    if (session.reservationId) {
      await reservationRepo.update(
        session.reservationId,
        { reservationStatus: ReservationStatus.COMPLETED },
      );
    }

    return sessionRepo.findOneOrFail({
      where: { id: session.id },
      relations: {
        customer: true,
        vehicle: true,
        facility: true,
        slot: true,
      },
    });
  });
}

}
