import { BadRequestException, Body, Controller, Get, HttpCode, Param, Post, Query, Res } from '@nestjs/common';
import { Response } from 'express';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { InvoiceDraftLine } from '../../domain/invoice';
import { StoreService } from '../../common/store';
import { InvoicePdfService } from './invoice-pdf.service';
import { InvoicingService } from './invoicing.service';

export class DraftLineDto {
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @IsNumber()
  @Type(() => Number)
  taxYear!: number;

  @IsString()
  @IsNotEmpty()
  serviceKey!: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class DraftDto {
  @IsString()
  @IsNotEmpty()
  billToClientId!: string;

  @IsString()
  @IsNotEmpty()
  billToName!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DraftLineDto)
  lines!: DraftLineDto[] & InvoiceDraftLine[];
}

export class PaymentDto {
  @IsNumber()
  @Type(() => Number)
  amount!: number;

  @IsString()
  @IsNotEmpty()
  method!: string;

  @IsOptional()
  @IsString()
  payorClientId?: string;
}

@Controller('invoices')
export class InvoicingController {
  constructor(
    private readonly invoicing: InvoicingService,
    private readonly pdfService: InvoicePdfService,
    private readonly store: StoreService,
  ) {}

  @Post('draft')
  draft(@Body() body: DraftDto) {
    return this.invoicing.draft({
      billToClientId: body.billToClientId,
      billToName: body.billToName,
      lines: body.lines,
    });
  }

  @Post(':id/issue')
  @HttpCode(200)
  issue(@Param('id') id: string) {
    return this.invoicing.issue(id);
  }

  @Post(':id/payments')
  @HttpCode(201)
  pay(@Param('id') id: string, @Body() body: PaymentDto) {
    return this.invoicing.recordPayment(id, body.amount, body.method, body.payorClientId);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.invoicing.get(id);
  }

  @Get(':id/allocation')
  allocation(@Param('id') id: string) {
    return this.invoicing.allocation(id);
  }

  @Get()
  list(
    @Query('clientId') clientId?: string,
    @Query('taxYear') taxYear?: string,
  ) {
    let invoices = this.store.invoices;
    if (clientId) {
      invoices = invoices.filter((i) => i.billToClientId === clientId);
    }
    if (taxYear) {
      const year = Number(taxYear);
      if (!Number.isInteger(year)) {
        throw new BadRequestException('taxYear must be an integer');
      }
      invoices = invoices.filter((i) =>
        i.lines.some((l) => l.taxYear === year),
      );
    }
    return invoices;
  }

  @Get('catalog/services')
  catalogServices() {
    return this.store.services;
  }

  @Get(':id/pdf')
  async pdf(@Param('id') id: string, @Res() res: Response) {
    const invoice = this.invoicing.get(id);
    // Drafts cannot be issued yet, so they are still printable.
    const buffer = await this.pdfService.render(invoice, invoice.status === 'draft');
    const filename = `invoice-${invoice.number}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', buffer.length);
    res.status(200).send(buffer);
  }
}

// Service catalogue is a top-level concern, not an invoice concern.
@Controller('services')
export class ServicesController {
  constructor(private readonly store: StoreService) {}

  @Get()
  list() {
    return this.store.services;
  }
}
