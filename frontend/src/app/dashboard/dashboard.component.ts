import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Invoice, Job, ServiceItem } from '../models';
import { ApiService } from '../core/api.service';

interface Health {
  status: string;
  uptimeSeconds: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, DecimalPipe],
  template: `
    <h1 class="page-title">Overview</h1>
    <p class="page-subtitle">Prototype of the RGB customization requirements. Every figure below comes from the API, not from hard-coded screens.</p>

    @if (error) {
      <div class="error-banner" role="alert">{{ error }}</div>
    }

    @if (loading) {
      <div class="empty">Loading prototype data…</div>
    } @else {
      <div class="row" style="margin-bottom: var(--space-5)">
        <a class="btn" routerLink="/invoices/new">Build a family invoice</a>
        <a class="btn btn--secondary" routerLink="/summary">Review a client summary</a>
      </div>

      <div class="card">
        <h2 class="card__title">Worked example: family invoice INV-2026-1002</h2>
        <p class="card__meta">One payor, four clients and tax years, one combined payment. This is the Example 3 scenario from the requirements.</p>
        <table class="table">
          <thead>
            <tr>
              <th scope="col">Client</th>
              <th scope="col">Tax year</th>
              <th scope="col" class="table--num">Charge</th>
              <th scope="col" class="table--num">GST</th>
              <th scope="col" class="table--num">Total</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            @for (line of splitLines; track line.clientId + '-' + line.taxYear) {
              <tr>
                <td>{{ line.clientName }}</td>
                <td>{{ line.taxYear }}</td>
                <td class="table--num">{{ line.charge | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td class="table--num">{{ line.taxAmount | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td class="table--num">{{ line.total | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td><span class="badge" [class.badge--ok]="line.status === 'paid'">{{ line.status }}</span></td>
              </tr>
            }
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colspan="2">Totals</th>
              <td class="table--num">{{ exampleInvoice.subtotal | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
              <td class="table--num">{{ exampleInvoice.gst | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
              <td class="table--num">{{ exampleInvoice.total | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
              <td>
                <span class="badge" [class.badge--ok]="exampleInvoice.status === 'paid'">{{ exampleInvoice.status }}</span>
              </td>
            </tr>
          </tfoot>
        </table>
        <div class="row" style="margin-top: var(--space-4)">
          <a class="btn btn--secondary" [routerLink]="['/invoices']">See all invoices</a>
        </div>
      </div>

      <div class="card">
        <h2 class="card__title">Open jobs</h2>
        <p class="card__meta">Simplified job tracking. Each job is tied to one client, one tax year or reporting period and one service.</p>
        @if (jobs.length === 0) {
          <p class="empty">No jobs recorded.</p>
        } @else {
          <table class="table">
            <thead>
              <tr>
                <th scope="col">Job</th>
                <th scope="col">Client</th>
                <th scope="col">Reporting period</th>
                <th scope="col">Assigned</th>
                <th scope="col">Due</th>
                <th scope="col">Status</th>
                <th scope="col">Missing information</th>
              </tr>
            </thead>
            <tbody>
              @for (job of jobs; track job.id) {
                <tr>
                  <td>{{ job.jobName }}</td>
                  <td>{{ job.clientId }}</td>
                  <td>{{ job.reportingPeriod }}</td>
                  <td>{{ job.assignedEmployee }}</td>
                  <td>{{ job.dueDate | date: 'yyyy-MM-dd' }}</td>
                  <td><span class="badge">{{ job.status }}</span></td>
                  <td class="muted">{{ job.missingInformation.length ? job.missingInformation.join('; ') : '—' }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>

      <div class="card">
        <h2 class="card__title">Service catalogue</h2>
        <p class="card__meta">Prices are the indicative figures from the requirements. GST rate is configurable per service.</p>
        <table class="table">
          <thead>
            <tr>
              <th scope="col">Service</th>
              <th scope="col">Description</th>
              <th scope="col" class="table--num">Fee</th>
              <th scope="col" class="table--num">Tax rate</th>
            </tr>
          </thead>
          <tbody>
            @for (service of services; track service.key) {
              <tr>
                <td>{{ service.label }}</td>
                <td class="muted">{{ service.description }}</td>
                <td class="table--num">{{ service.baseFee | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td class="table--num">{{ service.taxRate * 100 | number: '1.0-0' }}%</td>
              </tr>
            }
          </tbody>
        </table>
        <p class="card__meta" style="margin-top: var(--space-4); margin-bottom: 0">
          Note: the catalogue uses 5% GST. If any client files in an HST or QST province this rate must become per-client, otherwise invoices will be wrong.
        </p>
      </div>
    }
  `,
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);

  jobs: Job[] = [];
  services: ServiceItem[] = [];
  exampleInvoice: Invoice = {
    id: '',
    number: '',
    billToClientId: '',
    billToName: '',
    lines: [],
    subtotal: 0,
    gst: 0,
    total: 0,
    status: 'paid',
    payments: [],
    createdAt: '',
  };
  loading = true;
  error = '';

  ngOnInit(): void {
    this.api.allocation('P1001').subscribe({
      next: (allocation) => {
        this.exampleInvoice = allocation.invoice;
        this.jobs = [];
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.error = `Could not load the worked example (${err.status ?? 'network error'}).`;
        this.loading = false;
      },
    });
    this.api.jobs().subscribe((jobs) => (this.jobs = jobs));
    this.api.services().subscribe({
      next: (services) => (this.services = services),
      error: () => (this.services = []),
    });
  }

  get splitLines() {
    return this.exampleInvoice.lines.map((l) => ({ ...l, clientName: l.clientName ?? l.clientId }));
  }
}
