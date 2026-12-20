import { Module } from '@nestjs/common';
import { ReturnsController } from './returns.controller';
import { SummaryService } from './summary.service';
import { StoreModule } from '../../common/store.module';

@Module({
  imports: [StoreModule],
  controllers: [ReturnsController],
  providers: [SummaryService],
  exports: [SummaryService],
})
export class SummaryModule {}
