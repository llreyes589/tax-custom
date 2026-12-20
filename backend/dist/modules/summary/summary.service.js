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
exports.SummaryService = void 0;
const common_1 = require("@nestjs/common");
const summary_1 = require("../../domain/summary");
const store_1 = require("../../common/store");
let SummaryService = class SummaryService {
    constructor(store) {
        this.store = store;
    }
    list() {
        return this.store.returns;
    }
    forClientAndYear(clientId, taxYear) {
        if (!Number.isInteger(taxYear) || taxYear < 2000 || taxYear > 2100) {
            throw new common_1.BadRequestException('taxYear must be between 2000 and 2100');
        }
        const client = this.store.clients.find((c) => c.id === clientId);
        if (!client)
            throw new store_1.NotFoundLocal('Client not found');
        const ret = this.store.returns.find((r) => r.clientId === clientId && r.taxYear === taxYear);
        if (!ret)
            throw new store_1.NotFoundLocal('Return not found for client and tax year');
        return (0, summary_1.buildSummary)(client, ret);
    }
    createReturn(input) {
        const client = this.store.clients.find((c) => c.id === input.clientId);
        if (!client)
            throw new store_1.NotFoundLocal('Client not found');
        const returnRecord = {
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
};
exports.SummaryService = SummaryService;
exports.SummaryService = SummaryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [store_1.StoreService])
], SummaryService);
//# sourceMappingURL=summary.service.js.map