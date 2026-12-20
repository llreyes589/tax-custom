import { BadRequestException, Injectable } from '@nestjs/common';
import { InvoiceDraftLine, buildInvoiceLines } from '../../domain/invoice';
import { InvoiceRecord, PaymentRecord } from '../../domain/types';
import { ConflictLocal, NotFoundLocal, StoreService } from '../../common/store';

@Injectable()
export class InvoicingService {

  constructor(private readonly store: StoreService) {}

  private seq = 1000;

  draft(input: { billToClientId: string; billToName: string; lines: InvoiceDraftLine[] }): InvoiceRecord {
    if (!input.billToClientId || !input.billToName) {
      throw new BadRequestException('billToClientId and billToName are required');
    }
    const built = buildInvoiceLines(input.lines, this.serviceIndex());

    const draft: InvoiceRecord = {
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

  issue(draftId: string): InvoiceRecord {
    const draft = this.store.invoices.find((i: InvoiceRecord) => i.id === draftId);
    if (!draft) throw new NotFoundLocal('Draft invoice not found');
    if (draft.status !== 'draft') throw new ConflictLocal('Only draft invoices can be issued');

    const issued: InvoiceRecord = {
      ...draft,
      id: draft.id,
      number: this.nextNumber(),
      status: 'issued' as const,
    };
    const index = this.store.invoices.findIndex((i: InvoiceRecord) => i.id === draft.id);
    this.store.invoices[index] = issued;
    return issued;
  }

  recordPayment(invoiceId: string, amount: number, method: string, payorClientId?: string): InvoiceRecord {
    const invoice = this.store.invoices.find((i: InvoiceRecord) => i.id === invoiceId);
    if (!invoice) throw new NotFoundLocal('Invoice not found');
    if (!['issued', 'partially_paid'].includes(invoice.status)) {
      throw new ConflictLocal(`Cannot record payment against an invoice with status ${invoice.status}`);
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ConflictLocal('Payment amount must be positive');
    }

    const remaining = invoice.total - this.paidTotal(invoice);
    if (amount > remaining + 0.005) {
      throw new ConflictLocal(`Payment exceeds remaining balance of ${remaining.toFixed(2)}`);
    }

    const payment: PaymentRecord = {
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

  get(id: string): InvoiceRecord {
    const invoice = this.store.invoices.find((i: InvoiceRecord) => i.id === id);
    if (!invoice) throw new NotFoundLocal('Invoice not found');
    return invoice;
  }

  private paidTotal(invoice: InvoiceRecord): number {
    return invoice.payments.reduce((s: number, p: PaymentRecord) => s + p.amount, 0);
  }

  private nextNumber(): string {
    this.seq += 1;
    return `INV-${new Date().getFullYear()}-${String(this.seq).padStart(3, '0')}`;
  }

  /** Per-line balances after a combined payment, split by client and tax year. */
  allocation(invoiceId: string): {
    invoice: InvoiceRecord;
    lines: (InvoiceRecord['lines'][number] & { outstanding: number; status: 'paid' | 'partially_paid' })[];
    paymentTotal: number;
    remaining: number;
    /** Cash received that has not been applied to any line yet. */
    unallocated: number;
    /** Sum of line outstanding amounts; should equal `remaining`. */
    paidBalance: number;
  } {
    const invoice = this.store.invoices.find((i: InvoiceRecord) => i.id === invoiceId);
    if (!invoice) throw new NotFoundLocal('Invoice not found');

    const paid = this.paidTotal(invoice);
    const paidBalance = this.paidBalance(invoice);
    let remainingToAllocate = paid;
    const lines = invoice.lines.map((l: InvoiceRecord['lines'][number]) => {
      const allocated = Math.min(l.total, Math.max(remainingToAllocate, 0));
      remainingToAllocate = Math.round((remainingToAllocate - allocated) * 100) / 100;
      const outstanding = Math.round((l.total - allocated) * 100) / 100;
      const client = this.store.clients.find((c) => c.id === l.clientId);
      return {
        ...l,
        clientName: client?.name ?? l.clientId,
        outstanding: outstanding > 0.005 ? outstanding : 0,
        status: (outstanding <= 0.005 ? 'paid' : 'partially_paid') as 'paid' | 'partially_paid',
      };
    });

    return {
      invoice,
      lines,
      paymentTotal: Math.round(paid * 100) / 100,
      // What the client still owes (invoice total minus payments received).
      remaining: Math.round(Math.max(invoice.total - paid, 0) * 100) / 100,
      // Cash on the invoice that has not been applied to any line yet.
      unallocated: remainingToAllocate,
      paidBalance,
    };
  }

  /** Total dollar amounts received against an invoice. */
  private paidBalance(invoice: InvoiceRecord): number {
    return Math.round(invoice.payments.reduce((s, p) => s + p.amount, 0) * 100) / 100;
  }

  private serviceIndex() {
    return new Map(this.store.services.map((s) => [s.key, s]));
  }
}
