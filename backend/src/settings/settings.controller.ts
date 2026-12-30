import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Patch,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NumberSequenceType, RoleName } from '@prisma/client';
import type { AuthUser } from '../common/guards/auth-user';
import { CurrentUser, Roles } from '../common/guards/decorators';
import { UpdateSequenceDto } from './dto/update-sequence.dto';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { NumberSequencesService } from './number-sequences.service';
import { SettingsService } from './settings.service';

@ApiTags('settings')
@ApiBearerAuth()
@Controller('settings')
export class SettingsController {
  constructor(
    private readonly settings: SettingsService,
    private readonly sequences: NumberSequencesService,
  ) {}

  @Get()
  find() {
    return this.settings.find();
  }

  @Roles(RoleName.admin)
  @Patch()
  update(@Body() dto: UpdateSettingsDto, @CurrentUser() actor: AuthUser) {
    return this.settings.update(dto, actor.id);
  }

  @Roles(RoleName.admin, RoleName.accountant)
  @Get('number-sequences')
  findSequences() {
    return this.sequences.findAll();
  }

  @Roles(RoleName.admin)
  @Patch('number-sequences/:type')
  updateSequence(
    @Param('type', new ParseEnumPipe(NumberSequenceType))
    type: NumberSequenceType,
    @Body() dto: UpdateSequenceDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.sequences.update(type, dto, actor.id);
  }
}
