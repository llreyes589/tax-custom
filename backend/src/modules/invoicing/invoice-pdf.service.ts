import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { buildInvoicePdf } from '../../domain/pdf';
import { InvoiceRecord } from '../../domain/types';

/**
 * Renders invoices to PDF bytes in memory.
 *
 * The layout maths lives in domain/pdf.ts so it can be exercised without a
 * filesystem or a client; this service only adapts the domain input to an
 * invoice record.
 */
@Injectable()
export class InvoicePdfService {
  private readonly logger = new Logger('InvoicePdfService');

  async render(invoice: InvoiceRecord, asDraft = false): Promise<Buffer> {
    try {
      return await buildInvoicePdf({ invoice, asDraft });
    } catch (error) {
      this.logger.error('Invoice PDF render failed', error instanceof Error ? error.stack : undefined);
      throw new BadRequestException('Invoice could not be rendered as a PDF');
    }
  }
}
