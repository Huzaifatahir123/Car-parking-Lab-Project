
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';

import { Facility } from '../../facilities/entities/facility.entity.js';
import { VehicleType } from '../../vehicles/entities/vehicle.entity.js'

@Entity('pricing_rules')
export class PricingRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'facility_id', type: 'uuid' })
  facilityId: string;

  @Column({
    name: 'vehicle_type',
    type: 'enum',
    enum: VehicleType,
    enumName: 'vehicle_type',
  })
  vehicleType: VehicleType;

  @Column({
    name: 'hourly_rate',
    type: 'numeric',
    precision: 10,
    scale: 2,
  })
  hourlyRate: string;

  @Column({
    name: 'daily_cap',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  dailyCap: string | null;

  @Column({
    name: 'grace_period_minutes',
    type: 'integer',
    default: 0,
  })
  gracePeriodMinutes: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'effective_from', type: 'timestamp' })
  effectiveFrom: Date;

  @Column({
    name: 'effective_until',
    type: 'timestamp',
    nullable: true,
  })
  effectiveUntil: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Facility, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'facility_id' })
  facility: Relation<Facility>;
}
