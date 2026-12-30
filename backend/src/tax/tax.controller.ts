import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import type { AuthUser } from '../common/guards/auth-user';
import { CurrentUser, Roles } from '../common/guards/decorators';
import {
  CreateTaxRateDto,
  CreateWhtTypeDto,
  UpdateTaxRateDto,
  UpdateWhtTypeDto,
} from './tax.dto';
import { TaxService } from './tax.service';

@ApiTags('tax')
@ApiBearerAuth()
@Controller()
export class TaxController {
  constructor(private readonly tax: TaxService) {}

  @Get('tax-rates')
  findTaxRates() {
    return this.tax.findTaxRates();
  }

  @Get('tax-rates/:id')
  findTaxRate(@Param('id', ParseUUIDPipe) id: string) {
    return this.tax.findTaxRate(id);
  }

  @Roles(RoleName.admin, RoleName.accountant)
  @Post('tax-rates')
  createTaxRate(@Body() dto: CreateTaxRateDto, @CurrentUser() actor: AuthUser) {
    return this.tax.createTaxRate(dto, actor.id);
  }

  @Roles(RoleName.admin, RoleName.accountant)
  @Patch('tax-rates/:id')
  updateTaxRate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTaxRateDto,
  ) {
    return this.tax.updateTaxRate(id, dto);
  }

  @Roles(RoleName.admin, RoleName.accountant)
  @Delete('tax-rates/:id')
  removeTaxRate(@Param('id', ParseUUIDPipe) id: string) {
    return this.tax.removeTaxRate(id);
  }

  @Get('wht-types')
  findWhtTypes() {
    return this.tax.findWhtTypes();
  }

  @Get('wht-types/:id')
  findWhtType(@Param('id', ParseUUIDPipe) id: string) {
    return this.tax.findWhtType(id);
  }

  @Roles(RoleName.admin, RoleName.accountant)
  @Post('wht-types')
  createWhtType(@Body() dto: CreateWhtTypeDto, @CurrentUser() actor: AuthUser) {
    return this.tax.createWhtType(dto, actor.id);
  }

  @Roles(RoleName.admin, RoleName.accountant)
  @Patch('wht-types/:id')
  updateWhtType(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateWhtTypeDto,
  ) {
    return this.tax.updateWhtType(id, dto);
  }

  @Roles(RoleName.admin, RoleName.accountant)
  @Delete('wht-types/:id')
  removeWhtType(@Param('id', ParseUUIDPipe) id: string) {
    return this.tax.removeWhtType(id);
  }
}
