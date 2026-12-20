import { HttpException } from '@nestjs/common';
export declare class NotFoundException extends HttpException {
    constructor(message: string);
}
export declare class ConflictException extends HttpException {
    constructor(message: string, details?: unknown);
}
export declare class UnprocessableException extends HttpException {
    constructor(message: string, details?: unknown);
}
export declare const isoDate: (d: Date) => string;
export declare const round2: (n: number) => number;
export declare function requireClientId(id: string): string;
export declare function requireTaxYear(year: number): number;
