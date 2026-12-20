import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { InvoicingModule } from './modules/invoicing/invoicing.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { SummaryModule } from './modules/summary/summary.module';

@Module({
  imports: [SummaryModule, InvoicingModule, JobsModule],
  controllers: [AppController],
  providers: [AllExceptionsFilter],
})
export class AppModule {}
