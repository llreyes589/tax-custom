import { JobRecord, JobStatus } from '../../domain/types';
import { StoreService } from '../../common/store';
export type JobPatch = {
    status?: JobStatus;
    assignedEmployee?: string;
    dueDate?: string;
    nextUpdateDate?: string;
    missingInformation?: string[];
    note?: string;
};
export declare class JobsService {
    private readonly store;
    constructor(store: StoreService);
    create(input: {
        clientId: string;
        jobName: string;
        serviceType?: string;
        reportingPeriod?: string;
        dueDate?: string;
        assignedEmployee?: string;
        status?: JobStatus;
    }): JobRecord;
    update(id: string, patch: JobPatch): JobRecord;
}
