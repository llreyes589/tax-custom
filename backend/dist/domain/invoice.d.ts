import { ServiceItem } from './types';
export declare const DEFAULT_TAX_RATE = 0.05;
export declare const round2: (n: number) => number;
export declare function taxAmount(fee: number, rate?: number): number;
export declare function subtotalOf(lines: {
    charge: number;
}[]): number;
export declare function totalOf(lines: {
    total: number;
}[]): number;
export declare function personalServiceBySlipCount(slipCount: number): ServiceItem;
export declare function personal(label: string, baseFee: number): ServiceItem;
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
export declare function buildInvoiceLines(draft: InvoiceDraftLine[], services: Map<string, ServiceItem>): BuiltInvoice;
