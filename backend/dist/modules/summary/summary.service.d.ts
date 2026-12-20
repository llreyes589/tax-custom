import { ReturnRecord } from '../../domain/types';
import { StoreService } from '../../common/store';
export declare class SummaryService {
    private readonly store;
    constructor(store: StoreService);
    list(): ReturnRecord[];
    forClientAndYear(clientId: string, taxYear: number): {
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
    createReturn(input: {
        clientId: string;
        taxYear: number;
        slipTypes: string[];
        medical?: string;
        donationsEligible?: string;
        northernEligible?: boolean;
        northernResidencyDays?: number;
        northernTrips?: {
            description: string;
            amount: number;
        }[];
    }): ReturnRecord;
}
