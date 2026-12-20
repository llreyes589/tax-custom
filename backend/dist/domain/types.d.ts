export interface MoneyLine {
    key: string;
    label: string;
    reported: number;
    applied: number;
    note?: string;
}
export interface IncomeLine {
    type: string;
    issuer: string;
    amount: number;
}
export interface ClientRef {
    id: string;
    name: string;
    province: string;
}
export interface SlipLine {
    type: string;
    issuer: string;
    amount: number;
}
export interface NorthernTrip {
    description: string;
    amount: number;
}
export interface ReturnRecord {
    id: string;
    clientId: string;
    taxYear: number;
    slips: SlipLine[];
    medical: number;
    donationsEligible: number;
    tuitionEligible: number;
    childCare: number;
    unionDues: number;
    rrspContribution: number;
    fhsaContribution: number;
    rrspRoomRemaining: number;
    northernResidencyDays: number;
    northernEligible: boolean;
    northernTrips: NorthernTrip[];
    dependants: number;
    carryforwardTuition: number;
    carryforwardDonations: number;
    carryforwardCapitalLosses: number;
}
export interface SummaryLine {
    key: string;
    label: string;
    reported: number;
    applied: number;
    note?: string;
}
export interface TaxSummary {
    client: ClientRef;
    taxYear: number;
    income: {
        lines: IncomeLine[];
        total: number;
    };
    deductions: SummaryLine[];
    credits: SummaryLine[];
    carryforwards: SummaryLine[];
    totals: {
        totalIncome: number;
        totalDeductions: number;
        totalCredits: number;
    };
    estimatedRefundOrOwing: number | null;
    estimateBasis: string;
    preparerNotes: string[];
    generatedAt: string;
}
export interface ServiceItem {
    key: string;
    label: string;
    description: string;
    baseFee: number;
    taxRate: number;
}
export interface PaymentRecord {
    id: string;
    invoiceId: string;
    amount: number;
    method: string;
    paidAt: string;
    payorClientId?: string;
}
export interface InvoiceLine {
    clientId: string;
    clientName: string;
    taxYear: number;
    serviceKey: string;
    description: string;
    charge: number;
    taxRate: number;
    taxAmount: number;
    total: number;
}
export type InvoiceLineInput = InvoiceLine;
export type InvoiceStatus = 'draft' | 'issued' | 'paid' | 'partially_paid' | 'cancelled';
export interface InvoiceRecord {
    id: string;
    number: string;
    billToClientId: string;
    billToName: string;
    taxYear?: number;
    lines: InvoiceLine[];
    subtotal: number;
    gst: number;
    total: number;
    status: InvoiceStatus;
    payments: PaymentRecord[];
    createdAt: string;
}
export type JobStatus = 'open' | 'awaiting_info' | 'in_progress' | 'review' | 'filed' | 'invoiced' | 'paid' | 'archived';
export interface JobRecord {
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
