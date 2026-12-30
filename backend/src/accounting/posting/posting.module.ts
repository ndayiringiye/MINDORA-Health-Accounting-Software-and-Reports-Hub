import { Module } from '@nestjs/common';
import { SettingsModule } from '../../settings/settings.module';
import { PostingService } from './posting.service';
@Module({
  imports: [SettingsModule],
  providers: [PostingService],
  exports: [PostingService],
})
export class PostingModule {}