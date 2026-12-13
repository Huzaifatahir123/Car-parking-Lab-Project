
import {
  IsUUID,
  IsOptional,
} from 'class-validator';

export class CheckInDto {
  @IsUUID()
  customerId: string;

  @IsUUID()
  vehicleId: string;

  @IsUUID()
  facilityId: string;

  @IsUUID()
  slotId: string;

  @IsOptional()
  @IsUUID()
  reservationId?: string;
}
