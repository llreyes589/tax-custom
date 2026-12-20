import { InvoiceDraftLine } from '../../domain/invoice';
import { InvoiceRecord } from '../../domain/types';
import { StoreService } from '../../common/store';
export declare class InvoicingService {
    private readonly store;
    constructor(store: StoreService);
    private seq;
    draft(input: {
        billToClientId: string;
        billToName: string;
        lines: InvoiceDraftLine[];
    }): InvoiceRecord;
    issue(draftId: string): InvoiceRecord;
    recordPayment(invoiceId: string, amount: number, method: string, payorClientId?: string): InvoiceRecord;
    get(id: string): InvoiceRecord;
    private paidTotal;
    private nextNumber;
    allocation(invoiceId: string): {
        invoice: InvoiceRecord;
        lines: (InvoiceRecord['lines'][number] & {
            outstanding: number;
            status: 'paid' | 'partially_paid';
        })[];
        paymentTotal: number;
        remaining: number;
        unallocated: number;
        paidBalance: number;
    };
    private paidBalance;
    private serviceIndex;
}
