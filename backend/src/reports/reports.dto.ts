import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsISO8601, IsOptional, Matches } from 'class-validator';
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
  @ApiPropertyOptional({ enum: ['previous_period', 'previous_year'] })
  @IsOptional()
  @IsIn(['previous_period', 'previous_year'])
  compare?: string;
  @ApiPropertyOptional({ enum: ['json', 'csv', 'pdf'] })
  @IsOptional()
  @IsIn(['json', 'csv', 'pdf'])
  format?: string;
}
