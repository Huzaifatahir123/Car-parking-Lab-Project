import { IsUUID } from 'class-validator';

export class AssignFacilityDto {
  @IsUUID()
  operatorId: string;

  @IsUUID()
  facilityId: string;
}