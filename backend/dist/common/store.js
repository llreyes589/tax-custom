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
exports.StoreService = exports.ConflictLocal = exports.NotFoundLocal = void 0;
const common_1 = require("@nestjs/common");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
class NotFoundLocal extends common_1.NotFoundException {
    constructor(message) {
        super({ code: 'NOT_FOUND', message });
    }
}
exports.NotFoundLocal = NotFoundLocal;
class ConflictLocal extends common_1.ConflictException {
    constructor(message, details) {
        super({ code: 'CONFLICT', message, details });
    }
}
exports.ConflictLocal = ConflictLocal;
let StoreService = class StoreService {
    constructor() {
        this.logger = new common_1.Logger('StoreService');
        this.clients = [];
        this.returns = [];
        this.invoices = [];
        this.jobs = [];
        this.services = [
            { key: 'personal_no_income', label: 'Personal tax - no income', description: 'Preparation and filing', baseFee: 35, taxRate: 0.05 },
            { key: 'personal_1_2_t4', label: 'Personal tax - 1-2 T4 slips', description: 'Preparation and filing', baseFee: 40, taxRate: 0.05 },
            { key: 'personal_multiple_t4', label: 'Personal tax - multiple T-slips', description: 'Preparation and filing', baseFee: 50, taxRate: 0.05 },
            { key: 'self_employment', label: 'Self-employment: T2125 preparation', description: 'Business income and expenses', baseFee: 120, taxRate: 0.05 },
            { key: 'rental_income', label: 'Rental income: T776 preparation', description: 'Rental income and expenses', baseFee: 140, taxRate: 0.05 },
            { key: 'gst_filing', label: 'GST filing', description: 'Preparation and filing of GST returns', baseFee: 100, taxRate: 0.05 },
        ];
        this.seed();
    }
    ensureStore() {
        if ((0, node_fs_1.existsSync)((0, node_path_1.join)(process.cwd(), 'store.json'))) {
            this.logger.warn('store.json found; prototype uses in-memory state and ignores it');
        }
    }
    onModuleInit() {
        this.ensureStore();
        this.logger.log(`Seeded ${this.clients.length} clients, ${this.returns.length} returns, ${this.jobs.length} jobs`);
    }
    seed() {
        this.clients.push({ id: 'C001', name: 'Maria Santos', province: 'AB' }, { id: 'C002', name: 'John Santos', province: 'AB' }, { id: 'C003', name: 'Angela Santos', province: 'AB' });
        this.returns.push({
            id: 'R001',
            clientId: 'C001',
            taxYear: 2026,
            slips: [
                { type: 'T4', issuer: 'Employer A', amount: 65000 },
                { type: 'T4', issuer: 'Employer B', amount: 12000 },
                { type: 'T5', issuer: 'ATB Financial', amount: 250 },
            ],
            medical: 1250,
            donationsEligible: 500,
            tuitionEligible: 2500,
            childCare: 2000,
            unionDues: 850,
            rrspContribution: 3000,
            fhsaContribution: 0,
            rrspRoomRemaining: 4000,
            northernResidencyDays: 365,
            northernEligible: true,
            northernTrips: [
                { description: 'Trip to northern home - winter', amount: 1400 },
                { description: 'Trip to northern home - summer', amount: 1000 },
            ],
            dependants: 2,
            carryforwardTuition: 0,
            carryforwardDonations: 0,
            carryforwardCapitalLosses: 0,
        }, {
            id: 'R002',
            clientId: 'C001',
            taxYear: 2025,
            slips: [
                { type: 'T4', issuer: 'Employer A', amount: 62000 },
                { type: 'T5', issuer: 'ATB Financial', amount: 180 },
            ],
            medical: 900,
            donationsEligible: 700,
            tuitionEligible: 1200,
            childCare: 1500,
            unionDues: 800,
            rrspContribution: 2500,
            fhsaContribution: 0,
            rrspRoomRemaining: 4000,
            northernResidencyDays: 365,
            northernEligible: true,
            northernTrips: [{ description: 'Trip to northern home', amount: 1200 }],
            dependants: 1,
            carryforwardTuition: 0,
            carryforwardDonations: 0,
            carryforwardCapitalLosses: 0,
        }, {
            id: 'R003',
            clientId: 'C002',
            taxYear: 2026,
            slips: [{ type: 'T4', issuer: 'Employer C', amount: 48000 }],
            medical: 0,
            donationsEligible: 0,
            tuitionEligible: 0,
            childCare: 0,
            unionDues: 0,
            rrspContribution: 0,
            fhsaContribution: 0,
            rrspRoomRemaining: 4000,
            northernResidencyDays: 0,
            northernEligible: false,
            northernTrips: [],
            dependants: 1,
            carryforwardTuition: 0,
            carryforwardDonations: 0,
            carryforwardCapitalLosses: 0,
        }, {
            id: 'R004',
            clientId: 'C003',
            taxYear: 2026,
            slips: [],
            medical: 0,
            donationsEligible: 0,
            tuitionEligible: 0,
            childCare: 0,
            unionDues: 0,
            rrspContribution: 0,
            fhsaContribution: 0,
            rrspRoomRemaining: 4000,
            northernResidencyDays: 0,
            northernEligible: false,
            northernTrips: [],
            dependants: 0,
            carryforwardTuition: 0,
            carryforwardDonations: 0,
            carryforwardCapitalLosses: 0,
        });
        this.jobs.push({
            id: 'J001',
            clientId: 'C001',
            jobName: '2026 T1 - Personal tax',
            serviceType: 'Personal tax',
            reportingPeriod: '2026',
            dateCreated: '2026-01-15',
            dueDate: '2026-04-30',
            nextUpdateDate: '2026-02-01',
            assignedEmployee: 'A. Reyes',
            status: 'awaiting_info',
            missingInformation: ['Tuition certificate for 2026', 'Medical receipts for pharmacy claims'],
            notes: ['Client portal link sent 2026-01-20'],
        }, {
            id: 'J002',
            clientId: 'C002',
            jobName: '2026 T1 - Personal tax',
            serviceType: 'Personal tax',
            reportingPeriod: '2026',
            dateCreated: '2026-02-01',
            dueDate: '2026-06-15',
            nextUpdateDate: '2026-03-01',
            assignedEmployee: 'A. Reyes',
            status: 'in_progress',
            missingInformation: [],
            notes: ['T4 received', 'Filing deadline differs from payment deadline; flagged for review'],
        }, {
            id: 'J003',
            clientId: 'C001',
            jobName: 'GST filing - Q3 2026',
            serviceType: 'GST filing',
            reportingPeriod: '2026-Q3',
            dateCreated: '2026-08-01',
            dueDate: '2026-10-30',
            nextUpdateDate: '2026-09-01',
            assignedEmployee: 'M. Lizo',
            status: 'open',
            missingInformation: ['Transaction summary from bookkeeper'],
            notes: [],
        });
        this.invoices.push({
            id: 'INV001',
            number: 'INV-2027-001',
            billToClientId: 'C001',
            billToName: 'Maria Santos',
            lines: [
                {
                    clientId: 'C001',
                    clientName: 'Maria Santos',
                    taxYear: 2024,
                    serviceKey: 'personal_multiple_t4',
                    description: 'Personal tax - multiple T-slips',
                    charge: 50,
                    taxRate: 0.05,
                    taxAmount: 2.5,
                    total: 52.5,
                },
                {
                    clientId: 'C001',
                    clientName: 'Maria Santos',
                    taxYear: 2025,
                    serviceKey: 'personal_multiple_t4',
                    description: 'Personal tax - multiple T-slips',
                    charge: 50,
                    taxRate: 0.05,
                    taxAmount: 2.5,
                    total: 52.5,
                },
                {
                    clientId: 'C002',
                    clientName: 'John Santos',
                    taxYear: 2026,
                    serviceKey: 'personal_1_2_t4',
                    description: 'Personal tax - 1-2 T4 slips',
                    charge: 40,
                    taxRate: 0.05,
                    taxAmount: 2,
                    total: 42,
                },
                {
                    clientId: 'C003',
                    clientName: 'Angela Santos',
                    taxYear: 2026,
                    serviceKey: 'personal_no_income',
                    description: 'Personal tax - no income',
                    charge: 35,
                    taxRate: 0.05,
                    taxAmount: 1.75,
                    total: 36.75,
                },
            ],
            subtotal: 175,
            gst: 8.75,
            total: 183.75,
            status: 'paid',
            payments: [
                {
                    id: 'P001',
                    invoiceId: 'INV001',
                    amount: 183.75,
                    method: 'bank_transfer',
                    paidAt: '2026-09-01T14:22:00Z',
                    payorClientId: 'C001',
                },
            ],
            createdAt: '2026-08-20T09:00:00Z',
        });
    }
    client(id) {
        const c = this.clients.find((x) => x.id === id);
        if (!c)
            throw new NotFoundLocal('Client not found');
        return c;
    }
    returnFor(clientId, taxYear) {
        const r = this.returns.find((x) => x.clientId === clientId && x.taxYear === taxYear);
        if (!r)
            throw new NotFoundLocal('Return not found for client and tax year');
        return r;
    }
    invoice(id) {
        const i = this.invoices.find((x) => x.id === id);
        if (!i)
            throw new NotFoundLocal('Invoice not found');
        return i;
    }
    job(id) {
        const j = this.jobs.find((x) => x.id === id);
        if (!j)
            throw new NotFoundLocal('Job not found');
        return j;
    }
    service(key) {
        const s = this.services.find((x) => x.key === key);
        if (!s)
            throw new common_1.BadRequestException(`Unknown service key: ${key}`);
        return s;
    }
};
exports.StoreService = StoreService;
exports.StoreService = StoreService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], StoreService);
//# sourceMappingURL=store.js.map