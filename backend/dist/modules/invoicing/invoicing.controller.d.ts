import { InvoiceDraftLine } from '../../domain/invoice';
import { StoreService } from '../../common/store';
import { InvoicingService } from './invoicing.service';
export declare class DraftLineDto {
    clientId: string;
    taxYear: number;
    serviceKey: string;
    description?: string;
}
export declare class DraftDto {
    billToClientId: string;
    billToName: string;
    lines: DraftLineDto[] & InvoiceDraftLine[];
}
export declare class PaymentDto {
    amount: number;
    method: string;
    payorClientId?: string;
}
export declare class InvoicingController {
    private readonly invoicing;
    private readonly store;
    constructor(invoicing: InvoicingService, store: StoreService);
    draft(body: DraftDto): import("../../domain/types").InvoiceRecord;
    issue(id: string): import("../../domain/types").InvoiceRecord;
    pay(id: string, body: PaymentDto): import("../../domain/types").InvoiceRecord;
    get(id: string): import("../../domain/types").InvoiceRecord;
    allocation(id: string): {
        invoice: import("../../domain/types").InvoiceRecord;
        lines: (import("../../domain/types").InvoiceRecord["lines"][number] & {
            outstanding: number;
            status: "paid" | "partially_paid";
        })[];
        paymentTotal: number;
        remaining: number;
        unallocated: number;
        paidBalance: number;
    };
    list(): import("../../domain/types").InvoiceRecord[];
    services(): import("../../common/store").ServiceItem[];
}
