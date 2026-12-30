import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { LedgerQueryDto } from './ledger.dto';
import { LedgerService } from './ledger.service';
@ApiTags('ledger')
@ApiBearerAuth()
@Controller('ledger')
export class LedgerController {
  constructor(private readonly ledger: LedgerService) {}
  @Get()
  findAll(@Query() query: LedgerQueryDto) {
    return this.ledger.findAll(query);
  }
}
