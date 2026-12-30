import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsISO8601, IsOptional, Matches } from 'class-validator';
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export class TrialBalanceQueryDto {
  @ApiPropertyOptional({ example: '2026-12-01' })
  @IsOptional()
  @Matches(DATE, { message: 'Use the format YYYY-MM-DD' })
  @IsISO8601({ strict: true })
  from?: string;
  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Matches(DATE, { message: 'Use the format YYYY-MM-DD' })
  @IsISO8601({ strict: true })
  to?: string;
  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Matches(DATE, { message: 'Use the format YYYY-MM-DD' })
  @IsISO8601({ strict: true })
  as_of?: string;
}
