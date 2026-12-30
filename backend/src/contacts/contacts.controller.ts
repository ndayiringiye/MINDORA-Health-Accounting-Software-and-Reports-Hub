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
import type { AuthUser } from '../common/guards/auth-user';
import { CurrentUser, Roles } from '../common/guards/decorators';
import {
  ContactQueryDto,
  CreateContactDto,
  UpdateContactDto,
} from './contact.dto';
import { ContactsService } from './contacts.service';
@ApiTags('contacts')
@ApiBearerAuth()
@Controller('contacts')
export class ContactsController {
  constructor(private readonly contacts: ContactsService) {}
  @Get()
  findAll(@Query() query: ContactQueryDto) {
    return this.contacts.findAll(query);
  }
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.contacts.findOne(id);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Post()
  create(@Body() dto: CreateContactDto, @CurrentUser() actor: AuthUser) {
    return this.contacts.create(dto, actor.id);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateContactDto,
  ) {
    return this.contacts.update(id, dto);
  }
  @Roles(RoleName.admin, RoleName.accountant)
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.contacts.remove(id);
  }
}
