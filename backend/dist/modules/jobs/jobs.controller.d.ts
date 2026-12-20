import { JobRecord, JobStatus } from '../../domain/types';
import { JobsService } from './jobs.service';
import { StoreService } from '../../common/store';
export declare class UpdateJobDto {
    status?: JobStatus;
    assignedEmployee?: string;
    dueDate?: string;
    nextUpdateDate?: string;
    missingInformation?: string[];
    note?: string;
}
export declare class CreateJobDto {
    clientId: string;
    jobName: string;
    serviceType?: string;
    reportingPeriod?: string;
    dueDate?: string;
    assignedEmployee?: string;
    status?: JobStatus;
}
export declare class JobsController {
    private readonly jobs;
    private readonly store;
    constructor(jobs: JobsService, store: StoreService);
    list(): JobRecord[];
    create(body: CreateJobDto): JobRecord;
    update(id: string, body: UpdateJobDto): JobRecord;
}
