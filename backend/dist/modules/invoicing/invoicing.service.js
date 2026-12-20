"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoicingService = void 0;
const common_1 = require("@nestjs/common");
const invoice_1 = require("../../domain/invoice");
const store_1 = require("../../common/store");
let InvoicingService = class InvoicingService {
    constructor(store) {
        this.store = store;
        this.seq = 1000;
    }
    draft(input) {
        if (!input.billToClientId || !input.billToName) {
            throw new common_1.BadRequestException('billToClientId and billToName are required');
        }
        const built = (0, invoice_1.buildInvoiceLines)(input.lines, this.serviceIndex());
        const draft = {
            id: `P${++this.seq}`,
            number: `DRAFT-${Date.now().toString(36).toUpperCase()}`,
            billToClientId: input.billToClientId,
            billToName: input.billToName,
            lines: built.lines,
            subtotal: built.subtotal,
            gst: built.gst,
            total: built.total,
            status: 'draft',
            payments: [],
            createdAt: new Date().toISOString(),
        };
        this.store.invoices.push(draft);
        return draft;
    }
    issue(draftId) {
        const draft = this.store.invoices.find((i) => i.id === draftId);
        if (!draft)
            throw new store_1.NotFoundLocal('Draft invoice not found');
        if (draft.status !== 'draft')
            throw new store_1.ConflictLocal('Only draft invoices can be issued');
        const issued = {
            ...draft,
            id: draft.id,
            number: this.nextNumber(),
            status: 'issued',
        };
        const index = this.store.invoices.findIndex((i) => i.id === draft.id);
        this.store.invoices[index] = issued;
        return issued;
    }
    recordPayment(invoiceId, amount, method, payorClientId) {
        const invoice = this.store.invoices.find((i) => i.id === invoiceId);
        if (!invoice)
            throw new store_1.NotFoundLocal('Invoice not found');
        if (!['issued', 'partially_paid'].includes(invoice.status)) {
            throw new store_1.ConflictLocal(`Cannot record payment against an invoice with status ${invoice.status}`);
        }
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new store_1.ConflictLocal('Payment amount must be positive');
        }
        const remaining = invoice.total - this.paidTotal(invoice);
        if (amount > remaining + 0.005) {
            throw new store_1.ConflictLocal(`Payment exceeds remaining balance of ${remaining.toFixed(2)}`);
        }
        const payment = {
            id: `P${++this.seq}`,
            invoiceId: invoice.id,
            amount: Number(amount.toFixed(2)),
            method,
            paidAt: new Date().toISOString(),
            ...(payorClientId ? { payorClientId } : {}),
        };
        invoice.payments.push(payment);
        invoice.status = this.paidTotal(invoice) >= invoice.total - 0.005 ? 'paid' : 'partially_paid';
        return invoice;
    }
    get(id) {
        const invoice = this.store.invoices.find((i) => i.id === id);
        if (!invoice)
            throw new store_1.NotFoundLocal('Invoice not found');
        return invoice;
    }
    paidTotal(invoice) {
        return invoice.payments.reduce((s, p) => s + p.amount, 0);
    }
    nextNumber() {
        this.seq += 1;
        return `INV-${new Date().getFullYear()}-${String(this.seq).padStart(3, '0')}`;
    }
    allocation(invoiceId) {
        const invoice = this.store.invoices.find((i) => i.id === invoiceId);
        if (!invoice)
            throw new store_1.NotFoundLocal('Invoice not found');
        const paid = this.paidTotal(invoice);
        const paidBalance = this.paidBalance(invoice);
        let remainingToAllocate = paid;
        const lines = invoice.lines.map((l) => {
            const allocated = Math.min(l.total, Math.max(remainingToAllocate, 0));
            remainingToAllocate = Math.round((remainingToAllocate - allocated) * 100) / 100;
            const outstanding = Math.round((l.total - allocated) * 100) / 100;
            const client = this.store.clients.find((c) => c.id === l.clientId);
            return {
                ...l,
                clientName: client?.name ?? l.clientId,
                outstanding: outstanding > 0.005 ? outstanding : 0,
                status: (outstanding <= 0.005 ? 'paid' : 'partially_paid'),
            };
        });
        return {
            invoice,
            lines,
            paymentTotal: Math.round(paid * 100) / 100,
            remaining: Math.round(Math.max(invoice.total - paid, 0) * 100) / 100,
            unallocated: remainingToAllocate,
            paidBalance,
        };
    }
    paidBalance(invoice) {
        return Math.round(invoice.payments.reduce((s, p) => s + p.amount, 0) * 100) / 100;
    }
    serviceIndex() {
        return new Map(this.store.services.map((s) => [s.key, s]));
    }
};
exports.InvoicingService = InvoicingService;
exports.InvoicingService = InvoicingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [store_1.StoreService])
], InvoicingService);
//# sourceMappingURL=invoicing.service.js.map