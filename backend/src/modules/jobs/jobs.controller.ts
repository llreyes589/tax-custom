import { Body, Controller, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  IsArray,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { JobRecord, JobStatus } from '../../domain/types';
import { JobsService } from './jobs.service';
import { StoreService } from '../../common/store';

export class UpdateJobDto {
  @IsOptional()
  @IsIn(['open', 'awaiting_info', 'in_progress', 'review', 'filed', 'invoiced', 'paid', 'archived'])
  status?: JobStatus;

  @IsOptional()
  @IsString()
  assignedEmployee?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsDateString()
  nextUpdateDate?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  missingInformation?: string[];

  @IsOptional()
  @IsString()
  note?: string;
}

export class CreateJobDto {
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @IsString()
  @IsNotEmpty()
  jobName!: string;

  @IsOptional()
  @IsString()
  serviceType?: string;

  @IsOptional()
  @IsString()
  reportingPeriod?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  assignedEmployee?: string;

  @IsOptional()
  @IsIn(['open', 'awaiting_info', 'in_progress', 'review', 'filed', 'invoiced', 'paid', 'archived'])
  status?: JobStatus;
}

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService, private readonly store: StoreService) {}

  @Get()
  list(): JobRecord[] {
    return this.store.jobs;
  }

  @Post()
  @HttpCode(201)
  create(@Body() body: CreateJobDto) {
    return this.jobs.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateJobDto) {
    return this.jobs.update(id, body);
  }
}
