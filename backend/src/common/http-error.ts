import { BadRequestException, HttpException } from '@nestjs/common';

export class NotFoundException extends HttpException {
  constructor(message: string) {
    super({ code: 'NOT_FOUND', message }, 404);
  }
}

export class ConflictException extends HttpException {
  constructor(message: string, details?: unknown) {
    super({ code: 'CONFLICT', message, details }, 409);
  }
}

export class UnprocessableException extends HttpException {
  constructor(message: string, details?: unknown) {
    super({ code: 'UNPROCESSABLE', message, details }, 422);
  }
}

const pad = (n: number): string => n.toString().padStart(2, '0');

export const isoDate = (d: Date): string =>
  `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

export const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

export function requireClientId(id: string): string {
  if (!id) throw new BadRequestException('clientId is required');
  return id;
}

export function requireTaxYear(year: number): number {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new BadRequestException('taxYear must be between 2000 and 2100');
  }
  return year;
}
