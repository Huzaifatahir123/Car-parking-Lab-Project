import { Module } from '@nestjs/common';
import { PricingController } from './pricing.controller.js';
import { PricingService } from './pricing.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { Facility } from '../facilities/entities/facility.entity.js';
import { PricingRule } from './entities/pricing-rule.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([PricingRule, Facility]),
    AuthModule,
  ],
  controllers: [PricingController],
  providers: [PricingService]
})
export class PricingModule {}
