import { Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import type { AuthUser } from '../../common/guards/auth-user';
import { CurrentUser, Roles } from '../../common/guards/decorators';
import { PeriodsService } from './periods.service';
@ApiTags('periods')
@ApiBearerAuth()
@Controller('periods')
export class PeriodsController {
  constructor(private readonly periods: PeriodsService) {}
  @Get()
  findAll() {
    return this.periods.findAll();
  }
  @Roles(RoleName.admin)
  @Post(':id/close')
  close(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.periods.close(id, actor.id);
  }
  @Roles(RoleName.admin)
  @Post(':id/reopen')
  reopen(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.periods.reopen(id, actor.id);
  }
  @Roles(RoleName.accountant)
  @Post(':id/request-close')
  requestClose(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.periods.requestClose(id, actor.id);
  }
}
