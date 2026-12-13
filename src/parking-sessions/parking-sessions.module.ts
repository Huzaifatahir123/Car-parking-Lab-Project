
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ParkingSessionsController } from './parking-sessions.controller.js';
import { ParkingSessionsService } from './parking-sessions.service.js';
import { PricingRule } from '../pricing/entities/pricing-rule.entity.js';
import { ParkingSession } from './entities/parking-session.entity.js';
import { Reservation } from '../reservations/entities/reservation.entity.js';
import { Customer } from '../customers/entities/customer.entity.js';
import { Vehicle } from '../vehicles/entities/vehicle.entity.js';
import { Facility } from '../facilities/entities/facility.entity.js';
import { ParkingSlot } from '../parking-slots/entities/parking-slot.entity.js';

import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ParkingSession,
      Reservation,
      Customer,
      Vehicle,
      Facility,
      ParkingSlot,
      PricingRule,
    ]),
    AuthModule,
  ],
  controllers: [ParkingSessionsController],
  providers: [ParkingSessionsService],
})
export class ParkingSessionsModule {}
