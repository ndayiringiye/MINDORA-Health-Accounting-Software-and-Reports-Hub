import { Module } from '@nestjs/common';
import { NumberSequencesService } from './number-sequences.service';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';

@Module({
  controllers: [SettingsController],
  providers: [SettingsService, NumberSequencesService],
  exports: [NumberSequencesService],
})
export class SettingsModule {}