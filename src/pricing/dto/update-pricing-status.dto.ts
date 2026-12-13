
import { IsBoolean } from 'class-validator';

export class UpdatePricingStatusDto {
  @IsBoolean()
  isActive: boolean;
}
