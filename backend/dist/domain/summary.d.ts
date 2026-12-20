import { ReturnRecord } from './types';
export declare function buildSummary(client: {
    id: string;
    name: string;
    province: string;
}, r: ReturnRecord): {
    client: {
        id: string;
        name: string;
        province: string;
    };
    taxYear: number;
    income: {
        lines: {
            type: string;
            issuer: string;
            amount: number;
        }[];
        total: number;
    };
    deductions: {
        key: string;
        label: string;
        reported: number;
        applied: number;
        note?: string;
    }[];
    credits: {
        key: string;
        label: string;
        reported: number;
        applied: number;
        note?: string;
    }[];
    carryforwards: {
        key: string;
        label: string;
        reported: number;
        applied: number;
        note?: string;
    }[];
    totals: {
        totalIncome: number;
        totalDeductions: number;
        totalCredits: number;
    };
    estimatedRefundOrOwing: number | null;
    estimateBasis: string;
    preparerNotes: string[];
    generatedAt: string;
};
