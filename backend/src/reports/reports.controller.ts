import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TrialBalanceQueryDto } from './reports.dto';
import { exportReport, previousRange, withCompare } from './reports.export';
import { ReportsService } from './reports.service';
@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}
  @Get('trial-balance')
  async trialBalance(@Query() query: TrialBalanceQueryDto) {
    const { compare, format, ...range } = query;
    const current = await this.reports.trialBalance(range);
    const report = compare
      ? withCompare(current, await this.reports.trialBalance(previousRange(range, compare)))
      : current;
    return exportReport(report, format);
  }
}
