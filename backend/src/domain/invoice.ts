import { BadRequestException } from '@nestjs/common';
import { ServiceItem } from './types';

export const DEFAULT_TAX_RATE = 0.05;

export const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

export function taxAmount(fee: number, rate = DEFAULT_TAX_RATE): number {
  return round2(fee * rate);
}

export function subtotalOf(lines: { charge: number }[]): number {
  return round2(lines.reduce((s, l) => s + l.charge, 0));
}

export function totalOf(lines: { total: number }[]): number {
  return round2(lines.reduce((s, l) => s + l.total, 0));
}

/** Personal fee tier follows the requirements' published pricing. */
export function personalServiceBySlipCount(slipCount: number): ServiceItem {
  if (slipCount === 0) return personal('Personal tax - no income', 35);
  if (slipCount <= 2) return personal('Personal tax - 1-2 T4 slips', 40);
  return personal('Personal tax - multiple T-slips', 50);
}

export function personal(label: string, baseFee: number): ServiceItem {
  return {
    key: `personal_${label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`,
    label,
    description: 'Preparation and filing',
    baseFee,
    taxRate: DEFAULT_TAX_RATE,
  };
}

export interface InvoiceDraftLine {
  clientId: string;
  clientName: string;
  taxYear: number;
  serviceKey: string;
  description: string;
}

export interface BuiltInvoice {
  lines: {
    clientId: string;
    clientName: string;
    taxYear: number;
    serviceKey: string;
    description: string;
    charge: number;
    taxRate: number;
    taxAmount: number;
    total: number;
  }[];
  subtotal: number;
  gst: number;
  total: number;
}

/**
 * Builds invoice lines from a draft. Each line is priced and taxed independently,
 * which is what makes one combined payment safe to split per client and tax year.
 */
export function buildInvoiceLines(
  draft: InvoiceDraftLine[],
  services: Map<string, ServiceItem>,
): BuiltInvoice {
  if (draft.length === 0) throw new BadRequestException('At least one invoice line is required');

  const lines = draft.map((d) => {
    if (!d.clientId) throw new BadRequestException('clientId is required on every line');
    if (!Number.isInteger(d.taxYear) || d.taxYear < 2000 || d.taxYear > 2100) {
      throw new BadRequestException(`Invalid tax year: ${d.taxYear}`);
    }
    const service = services.get(d.serviceKey);
    if (!service) throw new BadRequestException(`Unknown service: ${d.serviceKey}`);

    const charge = service.baseFee;
    const tax = taxAmount(charge, service.taxRate);

    return {
      clientId: d.clientId,
      clientName: d.clientName,
      taxYear: d.taxYear,
      serviceKey: d.serviceKey,
      description: d.description || service.description,
      charge,
      taxRate: service.taxRate,
      taxAmount: tax,
      total: round2(charge + tax),
    };
  });

  const subtotal = subtotalOf(lines);
  const gst = round2(lines.reduce((s, l) => s + l.taxAmount, 0));

  return { lines, subtotal, gst, total: round2(subtotal + gst) };
}
