import { IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class AssignRequestDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  technicianId: number;
}
