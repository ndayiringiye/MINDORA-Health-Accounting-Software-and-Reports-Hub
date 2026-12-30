import { PostingModule } from '../posting/posting.module';
import { Module } from '@nestjs/common';
import { SettingsModule } from '../../settings/settings.module';
import { JournalsController } from './journals.controller';
import { JournalsService } from './journals.service';
@Module({
  imports: [SettingsModule, PostingModule],
  controllers: [JournalsController],
  providers: [JournalsService],
})
export class JournalsModule {}