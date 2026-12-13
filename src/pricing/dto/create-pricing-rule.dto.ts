
import {
  IsUUID,
  IsEnum,
  IsNumber,
  IsInt,
  IsDateString,
  IsOptional,
  IsBoolean,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';
import { VehicleType } from '../../vehicles/entities/vehicle.entity.js';

export class CreatePricingRuleDto {
  @IsUUID()
  facilityId: string;

  @IsEnum(VehicleType)
  vehicleType: VehicleType;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  hourlyRate: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  dailyCap?: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  gracePeriodMinutes: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsDateString()
  effectiveFrom: string;

  @IsOptional()
  @IsDateString()
  effectiveUntil?: string;
}
