import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Floor } from '../../floors/entities/floor.entities.js';

@Entity('zones')
export class Zone {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'floor_id', type: 'uuid' })
  floorId: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'zone_code', type: 'varchar', length: 50 })
  zoneCode: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Floor, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'floor_id' })
  floor: Floor;
}