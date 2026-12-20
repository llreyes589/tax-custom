import { Module } from '@nestjs/common';
import { StoreModule } from '../../common/store.module';
import { InvoicingController } from './invoicing.controller';
import { ServicesController } from './services.controller';
import { InvoicePdfService } from './invoice-pdf.service';
import { InvoicingService } from './invoicing.service';

@Module({
  imports: [StoreModule],
  controllers: [InvoicingController, ServicesController],
  providers: [InvoicingService, InvoicePdfService],
  exports: [InvoicingService, InvoicePdfService],
})
export class InvoicingModule {}
