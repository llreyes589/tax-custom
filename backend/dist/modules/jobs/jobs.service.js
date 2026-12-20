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
exports.JobsService = void 0;
const common_1 = require("@nestjs/common");
const store_1 = require("../../common/store");
const ORDER = [
    'open',
    'awaiting_info',
    'in_progress',
    'review',
    'filed',
    'invoiced',
    'paid',
    'archived',
];
let JobsService = class JobsService {
    constructor(store) {
        this.store = store;
    }
    create(input) {
        if (!input.clientId || !input.jobName) {
            throw new common_1.BadRequestException('clientId and jobName are required');
        }
        const job = {
            id: `J${this.store.jobs.length + 1}`,
            clientId: input.clientId,
            jobName: input.jobName,
            serviceType: input.serviceType ?? 'Personal tax',
            reportingPeriod: input.reportingPeriod ?? String(new Date().getFullYear()),
            dateCreated: new Date().toISOString().slice(0, 10),
            dueDate: input.dueDate ?? new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
            nextUpdateDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
            assignedEmployee: input.assignedEmployee ?? 'Unassigned',
            status: input.status ?? 'open',
            missingInformation: [],
            notes: [],
        };
        this.store.jobs.push(job);
        return job;
    }
    update(id, patch) {
        const job = this.store.jobs.find((j) => j.id === id);
        if (!job)
            throw new store_1.NotFoundLocal('Job not found');
        const next = patch.status ?? job.status;
        if (ORDER.indexOf(next) < ORDER.indexOf(job.status) && next !== 'archived') {
            throw new common_1.BadRequestException(`Cannot move job from ${job.status} to ${next}`);
        }
        job.status = next;
        if (patch.assignedEmployee !== undefined)
            job.assignedEmployee = patch.assignedEmployee;
        if (patch.dueDate !== undefined)
            job.dueDate = patch.dueDate;
        if (patch.nextUpdateDate !== undefined)
            job.nextUpdateDate = patch.nextUpdateDate;
        if (patch.missingInformation !== undefined)
            job.missingInformation = patch.missingInformation;
        if (patch.note)
            job.notes.push(`${new Date().toISOString().slice(0, 10)} - ${patch.note}`);
        return job;
    }
};
exports.JobsService = JobsService;
exports.JobsService = JobsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [store_1.StoreService])
], JobsService);
//# sourceMappingURL=jobs.service.js.map