import { BadRequestException, Injectable } from '@nestjs/common';
import { JobRecord, JobStatus } from '../../domain/types';
import { NotFoundLocal, StoreService } from '../../common/store';

const ORDER: JobStatus[] = [
  'open',
  'awaiting_info',
  'in_progress',
  'review',
  'filed',
  'invoiced',
  'paid',
  'archived',
];

export type JobPatch = {
  status?: JobStatus;
  assignedEmployee?: string;
  dueDate?: string;
  nextUpdateDate?: string;
  missingInformation?: string[];
  note?: string;
};

@Injectable()
export class JobsService {
  constructor(private readonly store: StoreService) {}

  create(input: {
    clientId: string;
    jobName: string;
    serviceType?: string;
    reportingPeriod?: string;
    dueDate?: string;
    assignedEmployee?: string;
    status?: JobStatus;
  }): JobRecord {
    if (!input.clientId || !input.jobName) {
      throw new BadRequestException('clientId and jobName are required');
    }
    const job: JobRecord = {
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

  update(id: string, patch: JobPatch): JobRecord {
    const job = this.store.jobs.find((j: JobRecord) => j.id === id);
    if (!job) throw new NotFoundLocal('Job not found');

    const next = patch.status ?? job.status;
    if (ORDER.indexOf(next) < ORDER.indexOf(job.status) && next !== 'archived') {
      throw new BadRequestException(`Cannot move job from ${job.status} to ${next}`);
    }

    job.status = next;
    if (patch.assignedEmployee !== undefined) job.assignedEmployee = patch.assignedEmployee;
    if (patch.dueDate !== undefined) job.dueDate = patch.dueDate;
    if (patch.nextUpdateDate !== undefined) job.nextUpdateDate = patch.nextUpdateDate;
    if (patch.missingInformation !== undefined) job.missingInformation = patch.missingInformation;
    if (patch.note) job.notes.push(`${new Date().toISOString().slice(0, 10)} - ${patch.note}`);
    return job;
  }
}
