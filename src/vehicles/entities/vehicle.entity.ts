
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Customer } from '../../customers/entities/customer.entity.js';

export enum VehicleType {
  CAR = 'car',
  MOTORCYCLE = 'motorcycle',
  SUV = 'suv',
  VAN = 'van',
  ELECTRIC_VEHICLE = 'electric_vehicle',
}

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId: string;

  @Column({
    name: 'registration_number',
    type: 'varchar',
    length: 30,
  })
  registrationNumber: string;

  @Column({
    name: 'vehicle_type',
    type: 'enum',
    enum: VehicleType,
    enumName: 'vehicle_type',
  })
  vehicleType: VehicleType;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  make: string | null;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  model: string | null;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  color: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Customer, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;
}
