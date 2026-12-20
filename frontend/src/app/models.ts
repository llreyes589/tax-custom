export interface Client {
  id: string;
  name: string;
  province: string;
}

export interface Slip {
  type: string;
  issuer: string;
  amount: number;
}

export interface SummaryLine {
  key: string;
  label: string;
  reported: number;
  applied: number;
  note?: string;
}

export interface TaxSummary {
  client: Client;
  taxYear: number;
  income: { lines: Slip[]; total: number };
  deductions: SummaryLine[];
  credits: SummaryLine[];
  carryforwards: SummaryLine[];
  totals: { totalIncome: number; totalDeductions: number; totalCredits: number };
  estimatedRefundOrOwing: number | null;
  estimateBasis: string;
  preparerNotes: string[];
  generatedAt: string;
}

export interface InvoiceLine {
  clientId: string;
  clientName?: string;
  taxYear: number;
  serviceKey: string;
  description: string;
  charge: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  outstanding?: number;
  status?: 'paid' | 'partially_paid';
}

export interface Invoice {
  id: string;
  number: string;
  billToClientId: string;
  billToName: string;
  lines: InvoiceLine[];
  subtotal: number;
  gst: number;
  total: number;
  status: 'draft' | 'issued' | 'paid' | 'partially_paid' | 'cancelled';
  payments: { id: string; invoiceId: string; amount: number; method: string; paidAt: string; payorClientId?: string }[];
  createdAt: string;
}

export interface Allocation {
  invoice: Invoice;
  lines: (InvoiceLine & { outstanding: number; status: 'paid' | 'partially_paid' })[];
  /** Total received on this invoice. */
  paymentTotal: number;
  /** Cash received that has not been applied to any line yet. */
  unallocated: number;
  /** What the client still owes: invoice total minus payments received. */
  remaining: number;
  /** Sum of line outstanding amounts (should equal `remaining`). */
  paidBalance: number;
}

export type JobStatus =
  | 'open'
  | 'awaiting_info'
  | 'in_progress'
  | 'review'
  | 'filed'
  | 'invoiced'
  | 'paid'
  | 'archived';

export interface Job {
  id: string;
  clientId: string;
  jobName: string;
  serviceType: string;
  reportingPeriod: string;
  dateCreated: string;
  dueDate: string;
  nextUpdateDate: string;
  assignedEmployee: string;
  status: JobStatus;
  missingInformation: string[];
  notes: string[];
}

export interface ServiceItem {
  key: string;
  label: string;
  description: string;
  baseFee: number;
  taxRate: number;
}

export interface Health {
  status: string;
  uptimeSeconds: number;
}
