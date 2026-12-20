import { ConflictException, NotFoundException, OnModuleInit } from '@nestjs/common';
import { JobRecord, ReturnRecord, InvoiceRecord } from '../domain/types';
export declare class NotFoundLocal extends NotFoundException {
    constructor(message: string);
}
export declare class ConflictLocal extends ConflictException {
    constructor(message: string, details?: unknown);
}
export interface Client {
    id: string;
    name: string;
    province: string;
}
export interface ServiceItem {
    key: string;
    label: string;
    description: string;
    baseFee: number;
    taxRate: number;
}
export declare class StoreService implements OnModuleInit {
    private readonly logger;
    readonly clients: Client[];
    readonly returns: ReturnRecord[];
    readonly invoices: InvoiceRecord[];
    readonly jobs: JobRecord[];
    readonly services: ServiceItem[];
    constructor();
    private ensureStore;
    onModuleInit(): void;
    private seed;
    client(id: string): Client;
    returnFor(clientId: string, taxYear: number): ReturnRecord;
    invoice(id: string): InvoiceRecord;
    job(id: string): JobRecord;
    service(key: string): ServiceItem;
}
