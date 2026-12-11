import { IsInt, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdatePartDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;
}
