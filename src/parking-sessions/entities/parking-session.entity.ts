
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';

import { Customer } from '../../customers/entities/customer.entity.js';
import { Vehicle } from '../../vehicles/entities/vehicle.entity.js';
import { Facility } from '../../facilities/entities/facility.entity.js';
import { ParkingSlot } from '../../parking-slots/entities/parking-slot.entity.js';
import { Reservation } from '../../reservations/entities/reservation.entity.js';
import { User } from '../../users/entities/user.entity.js';

export enum ParkingSessionStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
}

@Entity('parking_sessions')
export class ParkingSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'reservation_id', type: 'uuid', nullable: true })
  reservationId: string | null;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId: string;

  @Column({ name: 'vehicle_id', type: 'uuid' })
  vehicleId: string;

  @Column({ name: 'facility_id', type: 'uuid' })
  facilityId: string;

  @Column({ name: 'slot_id', type: 'uuid' })
  slotId: string;

  @Column({ name: 'check_in', type: 'timestamp' })
  checkIn: Date;

  @Column({ name: 'check_out', type: 'timestamp', nullable: true })
  checkOut: Date | null;

  @Column({
    type: 'enum',
    enum: ParkingSessionStatus,
    enumName: 'parking_session_status',
    default: ParkingSessionStatus.ACTIVE,
  })
  status: ParkingSessionStatus;

  @Column({ name: 'pricing_snapshot', type: 'jsonb', nullable: true })
  pricingSnapshot: Record<string, any> | null;

  @Column({
    name: 'total_amount',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  totalAmount: string | null;

  @Column({ name: 'check_in_operator', type: 'uuid' })
  checkInOperator: string;

  @Column({ name: 'check_out_operator', type: 'uuid', nullable: true })
  checkOutOperator: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @OneToOne(() => Reservation, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'reservation_id' })
  reservation: Relation<Reservation> | null;

  @ManyToOne(() => Customer, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customer_id' })
  customer: Relation<Customer>;

  @ManyToOne(() => Vehicle, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Relation<Vehicle>;

  @ManyToOne(() => Facility, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'facility_id' })
  facility: Relation<Facility>;

  @ManyToOne(() => ParkingSlot, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'slot_id' })
  slot: Relation<ParkingSlot>;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'check_in_operator' })
  checkInOperatorUser: Relation<User>;

  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'check_out_operator' })
  checkOutOperatorUser: Relation<User> | null;
}
