import {
  IsString,
  IsNotEmpty,
  IsBoolean,
  IsOptional,
  IsEnum,
  MaxLength,
} from 'class-validator';

import { SlotOperationalStatus } from '../entities/parking-slot.entity.js';

export class UpdateParkingSlotDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  slotNumber?: string;

  @IsOptional()
  @IsBoolean()
  hasEvCharger?: boolean;

  @IsOptional()
  @IsEnum(SlotOperationalStatus)
  operationalStatus?: SlotOperationalStatus;
}