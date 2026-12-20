import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Allocation,
  Health,
  Invoice,
  Job,
  ServiceItem,
  TaxSummary,
} from '../models';

export interface DraftInvoiceRequest {
  billToClientId: string;
  billToName: string;
  lines: {
    clientId: string;
    taxYear: number;
    serviceKey: string;
    description?: string;
  }[];
}

export interface CreateJobRequest {
  clientId: string;
  jobName: string;
  serviceType?: string;
  reportingPeriod?: string;
  dueDate?: string;
  assignedEmployee?: string;
  status?: Job['status'];
}

export interface JobPatch {
  status?: Job['status'];
  assignedEmployee?: string;
  dueDate?: string;
  nextUpdateDate?: string;
  missingInformation?: string[];
  note?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = (window as { __API_URL?: string }).__API_URL ?? '/api';

  health(): Observable<Health> {
    return this.http.get<Health>(`${this.base}/health`);
  }

  summary(clientId: string, taxYear: number): Observable<TaxSummary> {
    return this.http.get<TaxSummary>(`${this.base}/returns/${clientId}/${taxYear}`);
  }

  draftInvoice(body: DraftInvoiceRequest): Observable<Invoice> {
    return this.http.post<Invoice>(`${this.base}/invoices/draft`, body);
  }

  issueInvoice(id: string): Observable<Invoice> {
    return this.http.post<Invoice>(`${this.base}/invoices/${id}/issue`, {});
  }

  recordPayment(id: string, amount: number, method: string, payorClientId?: string): Observable<Invoice> {
    return this.http.post<Invoice>(`${this.base}/invoices/${id}/payments`, {
      amount,
      method,
      ...(payorClientId ? { payorClientId } : {}),
    });
  }

  allocation(id: string): Observable<Allocation> {
    return this.http.get<Allocation>(`${this.base}/invoices/${id}/allocation`);
  }

  invoicesForClient(clientId: string, taxYear?: number): Observable<Invoice[]> {
    const params = new HttpParams().set('clientId', clientId);
    const year = taxYear === undefined ? '' : `&taxYear=${taxYear}`;
    return this.http.get<Invoice[]>(`${this.base}/invoices${params}${year}`);
  }

  invoicePdf(id: string): Observable<Blob> {
    return this.http.get(`${this.base}/invoices/${id}/pdf`, { responseType: 'blob' });
  }

  invoices(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${this.base}/invoices`);
  }

  jobs(): Observable<Job[]> {
    return this.http.get<Job[]>(`${this.base}/jobs`);
  }

  createJob(body: CreateJobRequest): Observable<Job> {
    return this.http.post<Job>(`${this.base}/jobs`, body);
  }

  patchJob(id: string, patch: JobPatch): Observable<Job> {
    return this.http.patch<Job>(`${this.base}/jobs/${id}`, patch);
  }

  services(): Observable<ServiceItem[]> {
    return this.http.get<ServiceItem[]>(`${this.base}/services`);
  }
}
