import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TrialBalanceQueryDto } from './reports.dto';
import { ReportsService } from './reports.service';
@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}
  @Get('trial-balance')
  trialBalance(@Query() query: TrialBalanceQueryDto) {
    return this.reports.trialBalance(query);
  }
}
