import { CurrentUser, Roles } from '../../common/guards/decorators';
import { RoleName } from '@prisma/client';
import type { AuthUser } from '../../common/guards/auth-user';
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { CreateAccountDto, UpdateAccountDto } from './account.dto';
import { AccountsService } from './accounts.service';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accounts: AccountsService) {}
  @Get()
  findAll() {
    return this.accounts.findAll();
  }
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.accounts.findOne(id);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Post()
  create(@Body() dto: CreateAccountDto, @CurrentUser() user: AuthUser) {
    return this.accounts.create(dto, user.id);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateAccountDto) {
    return this.accounts.update(id, dto);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Delete(':id')
  archive(@Param('id', ParseUUIDPipe) id: string) {
    return this.accounts.archive(id);
  }
}
