import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsString,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

const present = (_: object, value: unknown) => value !== undefined;

export class UpdateSequenceDto {
  @ApiPropertyOptional({ example: 'INV-' })
  @ValidateIf(present)
  @IsString()
  @Matches(/^[A-Za-z0-9/_-]{0,10}$/, {
    message: 'Prefix: up to 10 letters, numbers, /, _ or -',
  })
  prefix?: string;

  @ApiPropertyOptional()
  @ValidateIf(present)
  @IsInt()
  @Min(1)
  @Max(2000000000)
  nextNumber?: number;
}