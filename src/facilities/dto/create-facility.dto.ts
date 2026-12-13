import {
  IsString,
  IsNotEmpty,
  MaxLength,
  Matches,
} from 'class-validator';

export class CreateFacilityDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  contactNumber: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  openingTime: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  closingTime: string;
}