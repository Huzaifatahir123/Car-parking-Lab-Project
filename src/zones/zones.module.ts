import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Zone } from './entities/zone.entity.js';
import { Floor } from '../floors/entities/floor.entities.js';

import { ZonesController } from './zones.controller.js';
import { ZonesService } from './zones.service.js';

import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Zone, Floor]),
    AuthModule,
  ],
  controllers: [ZonesController],
  providers: [ZonesService],
  exports: [ZonesService],
})
export class ZonesModule {}