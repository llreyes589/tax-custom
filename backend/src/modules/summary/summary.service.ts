import { BadRequestException, Injectable } from '@nestjs/common';
import { buildSummary } from '../../domain/summary';
import { ReturnRecord } from '../../domain/types';
import { NotFoundLocal, StoreService } from '../../common/store';

@Injectable()
export class SummaryService {
  constructor(private readonly store: StoreService) {}

  list(): ReturnRecord[] {
    return this.store.returns;
  }

  forClientAndYear(clientId: string, taxYear: number) {
    if (!Number.isInteger(taxYear) || taxYear < 2000 || taxYear > 2100) {
      throw new BadRequestException('taxYear must be between 2000 and 2100');
    }
    const client = this.store.clients.find((c) => c.id === clientId);
    if (!client) throw new NotFoundLocal('Client not found');
    const ret = this.store.returns.find((r) => r.clientId === clientId && r.taxYear === taxYear);
    if (!ret) throw new NotFoundLocal('Return not found for client and tax year');
    return buildSummary(client, ret);
  }

  createReturn(input: {
    clientId: string;
    taxYear: number;
    slipTypes: string[];
    medical?: string;
    donationsEligible?: string;
    northernEligible?: boolean;
    northernResidencyDays?: number;
    northernTrips?: { description: string; amount: number }[];
  }): ReturnRecord {
    const client = this.store.clients.find((c) => c.id === input.clientId);
    if (!client) throw new NotFoundLocal('Client not found');

    const returnRecord: ReturnRecord = {
      id: `R${this.store.returns.length + 1}`,
      clientId: input.clientId,
      taxYear: input.taxYear,
      slips: input.slipTypes.map((t, i) => ({
        type: t,
        issuer: `Issuer ${i + 1}`,
        amount: 0,
      })),
      medical: Number(input.medical ?? 0),
      donationsEligible: Number(input.donationsEligible ?? 0),
      tuitionEligible: 0,
      childCare: 0,
      unionDues: 0,
      rrspContribution: 0,
      fhsaContribution: 0,
      rrspRoomRemaining: 4000,
      northernResidencyDays: input.northernResidencyDays ?? 0,
      northernEligible: input.northernEligible ?? false,
      northernTrips: input.northernTrips ?? [],
      dependants: 0,
      carryforwardTuition: 0,
      carryforwardDonations: 0,
      carryforwardCapitalLosses: 0,
    };
    this.store.returns.push(returnRecord);
    return returnRecord;
  }
}
