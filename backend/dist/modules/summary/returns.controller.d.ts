import { SummaryService } from './summary.service';
declare class SlipDto {
    type: string;
    issuer: string;
    amount: number;
}
declare class CreateReturnDto {
    clientId: string;
    taxYear: number;
    medical?: string;
    donationsEligible?: string;
    northernEligible?: boolean;
    northernResidencyDays?: number;
    slips?: SlipDto[];
}
export declare class ReturnsController {
    private readonly summary;
    constructor(summary: SummaryService);
    list(): import("../../domain/types").ReturnRecord[];
    getSummary(clientId: string, taxYear: string): {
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
    create(body: CreateReturnDto): import("../../domain/types").ReturnRecord;
}
export {};
