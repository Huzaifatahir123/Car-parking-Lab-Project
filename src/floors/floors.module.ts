import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Floor } from './entities/floor.entities.js';
import { FloorsController } from './floors.controller.js';
import { FloorsService } from './floors.service.js';

import { AuthModule } from '../auth/auth.module.js';
import { Facility } from '../facilities/entities/facility.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Floor,Facility]),
    AuthModule,
  ],
  controllers: [FloorsController],
  providers: [FloorsService],
  exports: [FloorsService],
})
export class FloorsModule {}