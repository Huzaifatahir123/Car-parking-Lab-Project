import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ParkingSlot } from './entities/parking-slot.entity.js';
import { SlotVehicleType } from './entities/slot-vehicle-type.entity.js';
import { Zone } from '../zones/entities/zone.entity.js';

import { ParkingSlotsController } from './parking-slots.controller.js';
import { ParkingSlotsService } from './parking-slots.service.js';

import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ParkingSlot,
      SlotVehicleType,
      Zone,
    ]),
    AuthModule,
  ],
  controllers: [ParkingSlotsController],
  providers: [ParkingSlotsService],
  exports: [ParkingSlotsService],
})
export class ParkingSlotsModule {}