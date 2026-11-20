import { IsString, MinLength, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  @MinLength(3)
  @MaxLength(40)
  name: string;

  @IsString()
  @MaxLength(200)
  description: string;
}