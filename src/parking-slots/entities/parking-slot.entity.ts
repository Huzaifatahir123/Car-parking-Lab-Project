import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  
} from 'typeorm';
import type { Relation } from 'typeorm';

import { Zone } from '../../zones/entities/zone.entity.js';
import { SlotVehicleType } from './slot-vehicle-type.entity.js';

export enum SlotOperationalStatus {
  ACTIVE = 'active',
  BLOCKED = 'blocked',
  OUT_OF_SERVICE = 'out_of_service',
}

@Entity('parking_slots')
export class ParkingSlot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'zone_id', type: 'uuid' })
  zoneId: string;

  @Column({ name: 'slot_number', type: 'varchar', length: 30 })
  slotNumber: string;

  @Column({ name: 'has_ev_charger', type: 'boolean', default: false })
  hasEvCharger: boolean;

  @Column({
    name: 'operational_status',
    type: 'enum',
    enum: SlotOperationalStatus,
    enumName: 'slot_operational_status',
    default: SlotOperationalStatus.ACTIVE,
  })
  operationalStatus: SlotOperationalStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
  @OneToMany(
  () => SlotVehicleType,
  (slotVehicleType) => slotVehicleType.slot,
)
vehicleTypes: Relation<SlotVehicleType[]>;;

  @ManyToOne(() => Zone, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'zone_id' })
  zone: Zone;
}