import { Module } from '@nestjs/common';
import { StoreModule } from '../../common/store.module';
import { InvoicingController } from './invoicing.controller';
import { ServicesController } from './services.controller';
import { InvoicingService } from './invoicing.service';

@Module({
  imports: [StoreModule],
  controllers: [InvoicingController, ServicesController],
  providers: [InvoicingService],
  exports: [InvoicingService],
})
export class InvoicingModule {}
