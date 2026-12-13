
import {
  IsUUID,
  IsDateString,
  IsNotEmpty,
} from 'class-validator';

export class CreateReservationDto {
  @IsUUID()
  customerId: string;

  @IsUUID()
  vehicleId: string;

  @IsUUID()
  facilityId: string;

  @IsUUID()
  slotId: string;

  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;
}
