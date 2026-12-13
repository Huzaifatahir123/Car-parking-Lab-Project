
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ReservationsController } from './reservations.controller.js';
import { ReservationsService } from './reservations.service.js';

import { Reservation } from './entities/reservation.entity.js';
import { Customer } from '../customers/entities/customer.entity.js';
import { Vehicle } from '../vehicles/entities/vehicle.entity.js';
import { Facility } from '../facilities/entities/facility.entity.js';
import { ParkingSlot } from '../parking-slots/entities/parking-slot.entity.js';
import { User } from '../users/entities/user.entity.js';
import { SlotVehicleType } from '../parking-slots/entities/slot-vehicle-type.entity.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Reservation,
      Customer,
      Vehicle,
      Facility,
      ParkingSlot,
      User,
      SlotVehicleType,
    ]),
    AuthModule,
  ],
  controllers: [ReservationsController],
  providers: [ReservationsService],
})
export class ReservationsModule {}
