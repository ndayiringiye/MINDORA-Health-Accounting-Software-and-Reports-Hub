import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import type { AuthUser } from '../../common/guards/auth-user';
import { CurrentUser, Roles } from '../../common/guards/decorators';
import {
  CreateJournalEntryDto,
  JournalQueryDto,
  ReverseJournalEntryDto,
  UpdateJournalEntryDto,
} from './journal.dto';
import { JournalsService } from './journals.service';

@ApiTags('journal-entries')
@ApiBearerAuth()
@Controller('journal-entries')
export class JournalsController {
  constructor(private readonly journals: JournalsService) {}
  @Get()
  findAll(@Query() query: JournalQueryDto) {
    return this.journals.findAll(query);
  }
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.journals.findOne(id);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Post()
  create(@Body() dto: CreateJournalEntryDto, @CurrentUser() actor: AuthUser) {
    return this.journals.create(dto, actor.id);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateJournalEntryDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.journals.update(id, dto, actor.id);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Delete(':id')
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.journals.remove(id, actor.id);
  }
  @Roles(RoleName.admin)
  @Post(':id/post')
  post(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.journals.post(id, actor.id);
  }
  @Roles(RoleName.admin)
  @Post(':id/reverse')
  reverse(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReverseJournalEntryDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.journals.reverse(id, dto, actor.id);
  }
}