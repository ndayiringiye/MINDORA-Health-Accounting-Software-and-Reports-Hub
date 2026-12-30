import { PartialType } from '@nestjs/swagger';
import {
  IsISO8601,
  IsNotEmpty,
  IsNumber,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class CreateTaxRateDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  type!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  percent!: number;

  @Matches(DATE)
  @IsISO8601({ strict: true })
  validFrom!: string;
}

export class UpdateTaxRateDto extends PartialType(CreateTaxRateDto) {}

export class CreateWhtTypeDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  percent!: number;

  @IsString()
  @IsNotEmpty()
  appliesTo!: string;

  @Matches(DATE)
  @IsISO8601({ strict: true })
  validFrom!: string;
}

export class UpdateWhtTypeDto extends PartialType(CreateWhtTypeDto) {}
