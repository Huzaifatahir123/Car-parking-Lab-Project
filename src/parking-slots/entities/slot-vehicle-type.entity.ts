import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { ParkingSlot } from './parking-slot.entity.js';

export enum VehicleType {
  CAR = 'car',
  MOTORCYCLE = 'motorcycle',
  SUV = 'suv',
  VAN = 'van',
  ELECTRIC_VEHICLE = 'electric_vehicle',
}

@Entity('slot_vehicle_types')
export class SlotVehicleType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'slot_id', type: 'uuid' })
  slotId: string;

  @Column({
    name: 'vehicle_type',
    type: 'enum',
    enum: VehicleType,
    enumName: 'vehicle_type',
  })
  vehicleType: VehicleType;

  @ManyToOne(() => ParkingSlot, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'slot_id' })
  slot: Relation<ParkingSlot>;
}