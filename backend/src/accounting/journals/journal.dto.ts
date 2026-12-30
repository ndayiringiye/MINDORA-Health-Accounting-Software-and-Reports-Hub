import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JournalStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/pagination/pagination-query.dto';

export const SEGMENT_CODES = [
  'board_game',
  'training',
  'subscription',
  'b2g',
  'clinic',
] as const;

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_RWF = 1_000_000_000_000;
const present = (_: object, value: unknown) => value !== undefined;

export class JournalLineDto {
  @ApiProperty()
  @IsUUID()
  accountId: string;
  @ApiProperty({ description: 'Whole RWF. Use 0 on a credit line' })
  @IsInt()
  @Min(0)
  @Max(MAX_RWF)
  debit: number;
  @ApiProperty({ description: 'Whole RWF. Use 0 on a debit line' })
  @IsInt()
  @Min(0)
  @Max(MAX_RWF)
  credit: number;
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;
  @ApiPropertyOptional({ enum: SEGMENT_CODES })
  @IsOptional()
  @IsIn(SEGMENT_CODES)
  segment?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contractId?: string;
}

export class CreateJournalEntryDto {
  @ApiProperty({ example: '2026-12-28' })
  @Matches(DATE, { message: 'Use the format YYYY-MM-DD' })
  @IsISO8601({ strict: true })
  date: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  memo?: string;

  @ApiProperty({ type: [JournalLineDto] })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => JournalLineDto)
  lines: JournalLineDto[];
}

export class UpdateJournalEntryDto {
  @ApiPropertyOptional({ example: '2026-12-28' })
  @ValidateIf(present)
  @Matches(DATE, { message: 'Use the format YYYY-MM-DD' })
  @IsISO8601({ strict: true })
  date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  memo?: string;

  @ApiPropertyOptional({ type: [JournalLineDto] })
  @ValidateIf(present)
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => JournalLineDto)
  lines?: JournalLineDto[];
}

export class ReverseJournalEntryDto {
  @ApiPropertyOptional({ description: 'Defaults to today' })
  @ValidateIf(present)
  @Matches(DATE, { message: 'Use the format YYYY-MM-DD' })
  @IsISO8601({ strict: true })
  date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  memo?: string;
}

export class JournalQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: JournalStatus })
  @IsOptional()
  @IsEnum(JournalStatus)
  status?: JournalStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @Matches(DATE, { message: 'Use the format YYYY-MM-DD' })
  @IsISO8601({ strict: true })
  from?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Matches(DATE, { message: 'Use the format YYYY-MM-DD' })
  @IsISO8601({ strict: true })
  to?: string;
}