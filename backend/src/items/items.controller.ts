import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import type { AuthUser } from '../common/guards/auth-user';
import { CurrentUser, Roles } from '../common/guards/decorators';
import {
  CreateItemDto,
  ItemQueryDto,
  PackageComponentsDto,
  PriceRulesDto,
  UpdateItemDto,
} from './item.dto';
import { ItemsService } from './items.service';

@ApiTags('items')
@ApiBearerAuth()
@Controller('items')
export class ItemsController {
  constructor(private readonly items: ItemsService) {}
  @Get()
  findAll(@Query() query: ItemQueryDto) {
    return this.items.findAll(query);
  }
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.items.findOne(id);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Post()
  create(@Body() dto: CreateItemDto, @CurrentUser() actor: AuthUser) {
    return this.items.create(dto, actor.id);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateItemDto) {
    return this.items.update(id, dto);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.items.remove(id);
  }
  @Get(':id/prices')
  getPrices(@Param('id', ParseUUIDPipe) id: string) {
    return this.items.getPrices(id);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Put(':id/prices')
  putPrices(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PriceRulesDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.items.putPrices(id, dto.prices, actor.id);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Put(':id/components')
  putComponents(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PackageComponentsDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.items.putComponents(id, dto.components, actor.id);
  }
}
