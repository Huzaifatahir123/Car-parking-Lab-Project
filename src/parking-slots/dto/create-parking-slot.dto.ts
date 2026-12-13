import {
  IsUUID,
  IsString,
  IsNotEmpty,
  IsBoolean,
  IsOptional,
  IsEnum,
  MaxLength,
  IsArray,
  ArrayNotEmpty,
  ArrayUnique,
} from 'class-validator';

import { VehicleType } from '../entities/slot-vehicle-type.entity.js';

export class CreateParkingSlotDto {
  @IsUUID()
  zoneId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  slotNumber: string;

  @IsOptional()
  @IsBoolean()
  hasEvCharger?: boolean;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsEnum(VehicleType, { each: true })
  vehicleTypes: VehicleType[];
}