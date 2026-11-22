import { IsString, MinLength, MaxLength } from 'class-validator';

export class ResolveRequestDto {
  @IsString()
  @MinLength(20)
  @MaxLength(1000)
  resolutionNote: string;
}
