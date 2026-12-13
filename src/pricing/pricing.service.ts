
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';

import { PricingRule } from './entities/pricing-rule.entity.js';
import { Facility } from '../facilities/entities/facility.entity.js';

import { CreatePricingRuleDto } from './dto/create-pricing-rule.dto.js';
import { UpdatePricingRuleDto } from './dto/update-pricing-rule.dto.js';

@Injectable()
export class PricingService {
  constructor(
    @InjectRepository(PricingRule)
    private readonly pricingRepository: Repository<PricingRule>,

    @InjectRepository(Facility)
    private readonly facilityRepository: Repository<Facility>,
  ) {}

  private async validateNoOverlap(
    facilityId: string,
    vehicleType: string,
    effectiveFrom: Date,
    effectiveUntil: Date | null,
    excludeId?: string,
  ): Promise<void> {
    const query = this.pricingRepository
      .createQueryBuilder('rule')
      .where('rule.facilityId = :facilityId', { facilityId })
      .andWhere('rule.vehicleType = :vehicleType', { vehicleType })
      .andWhere('rule.isActive = true')
      .andWhere('rule.effectiveFrom < :newEnd', {
        newEnd: effectiveUntil ?? 'infinity',
      })
      .andWhere(
        '(rule.effectiveUntil IS NULL OR rule.effectiveUntil > :newStart)',
        { newStart: effectiveFrom },
      );

    if (excludeId) {
      query.andWhere('rule.id != :excludeId', { excludeId });
    }

    const overlappingRule = await query.getOne();

    if (overlappingRule) {
      throw new ConflictException(
        'An active pricing rule already exists for this vehicle type during the selected period',
      );
    }
  }

  async create(dto: CreatePricingRuleDto): Promise<PricingRule> {
    const facility = await this.facilityRepository.findOne({
      where: { id: dto.facilityId },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    if (!facility.isActive) {
      throw new BadRequestException('Cannot create pricing for an inactive facility');
    }

    const effectiveFrom = new Date(dto.effectiveFrom);
    const effectiveUntil = dto.effectiveUntil
      ? new Date(dto.effectiveUntil)
      : null;

    if (
      effectiveUntil &&
      effectiveUntil <= effectiveFrom
    ) {
      throw new BadRequestException(
        'Effective until must be later than effective from',
      );
    }

    if (dto.isActive !== false) {
      await this.validateNoOverlap(
        dto.facilityId,
        dto.vehicleType,
        effectiveFrom,
        effectiveUntil,
      );
    }

    const rule = this.pricingRepository.create({
      ...dto,
      hourlyRate: String(dto.hourlyRate),
      dailyCap: dto.dailyCap !== undefined
        ? String(dto.dailyCap)
        : null,
      effectiveFrom,
      effectiveUntil,
      isActive: dto.isActive ?? true,
    });

    return this.pricingRepository.save(rule);
  }

  async getAll(): Promise<PricingRule[]> {
    return this.pricingRepository.find({
      relations: { facility: true },
      order: { createdAt: 'DESC' },
    });
  }

  async getByFacility(facilityId: string): Promise<PricingRule[]> {
    const facility = await this.facilityRepository.findOne({
      where: { id: facilityId },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    return this.pricingRepository.find({
      where: { facilityId },
      relations: { facility: true },
      order: { effectiveFrom: 'DESC' },
    });
  }

  async getById(id: string): Promise<PricingRule> {
    const rule = await this.pricingRepository.findOne({
      where: { id },
      relations: { facility: true },
    });

    if (!rule) {
      throw new NotFoundException('Pricing rule not found');
    }

    return rule;
  }

  async update(
    id: string,
    dto: UpdatePricingRuleDto,
  ): Promise<PricingRule> {
    const rule = await this.getById(id);

    const facilityId = dto.facilityId ?? rule.facilityId;
    const vehicleType = dto.vehicleType ?? rule.vehicleType;

    const effectiveFrom = dto.effectiveFrom
      ? new Date(dto.effectiveFrom)
      : rule.effectiveFrom;

    const effectiveUntil = dto.effectiveUntil !== undefined
      ? (dto.effectiveUntil ? new Date(dto.effectiveUntil) : null)
      : rule.effectiveUntil;

    if (effectiveUntil && effectiveUntil <= effectiveFrom) {
      throw new BadRequestException(
        'Effective until must be later than effective from',
      );
    }

    const isActive = dto.isActive ?? rule.isActive;

    if (isActive) {
      await this.validateNoOverlap(
        facilityId,
        vehicleType,
        effectiveFrom,
        effectiveUntil,
        id,
      );
    }

    if (dto.facilityId) {
      const facility = await this.facilityRepository.findOne({
        where: { id: dto.facilityId },
      });

      if (!facility) {
        throw new NotFoundException('Facility not found');
      }

      if (!facility.isActive && isActive) {
        throw new BadRequestException('Cannot activate pricing for an inactive facility');
      }
    }

    Object.assign(rule, dto, {
      facilityId,
      vehicleType,
      effectiveFrom,
      effectiveUntil,
      isActive,
      hourlyRate: dto.hourlyRate !== undefined
        ? String(dto.hourlyRate)
        : rule.hourlyRate,
      dailyCap: dto.dailyCap !== undefined
        ? String(dto.dailyCap)
        : rule.dailyCap,
    });

    return this.pricingRepository.save(rule);
  }

  async updateStatus(id: string, isActive: boolean): Promise<PricingRule> {
    const rule = await this.getById(id);

    if (isActive) {
      const facility = await this.facilityRepository.findOne({
        where: { id: rule.facilityId },
      });

      if (!facility || !facility.isActive) {
        throw new BadRequestException('Cannot activate pricing for an inactive facility');
      }

      await this.validateNoOverlap(
        rule.facilityId,
        rule.vehicleType,
        rule.effectiveFrom,
        rule.effectiveUntil,
        id,
      );
    }

    rule.isActive = isActive;
    return this.pricingRepository.save(rule);
  }
}
