import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OperatorFacilitiesController } from './operator-facilities.controller.js';
import { OperatorFacilitiesService } from './operator-facilities.service.js';

import { OperatorFacility } from './entities/operator-facility.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Facility } from '../facilities/entities/facility.entity.js';

import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([OperatorFacility, User, Facility]),
    AuthModule,
  ],
  controllers: [OperatorFacilitiesController],
  providers: [OperatorFacilitiesService],
})
export class OperatorFacilitiesModule {}