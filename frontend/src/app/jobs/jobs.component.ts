import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Allocation, Invoice, Job, JobStatus } from '../models';
import { ApiService } from '../core/api.service';

const STATUS_LABEL: Record<JobStatus, string> = {
  open: 'Open',
  awaiting_info: 'Awaiting information',
  in_progress: 'In progress',
  review: 'In review',
  filed: 'Filed',
  invoiced: 'Invoiced',
  paid: 'Paid',
  archived: 'Archived',
};

interface NewJob {
  jobName: string;
  clientId: string;
  reportingPeriod: string;
  dueDate: string;
  assignedEmployee: string;
  serviceType: string;
}

interface PaymentAmount {
  payAmount: number;
}

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe],
  template: `
    <h1 class="page-title">Jobs and tasks</h1>
    <p class="page-subtitle">
      Simplified tracking that replaces the full Jobs &amp; Billing module. Every job is one client, one tax year or
      reporting period and one service.
    </p>

    @if (error) {
      <div class="error-banner" role="alert">{{ error }}</div>
    }

    <form [formGroup]="form" (ngSubmit)="create()" class="card">
      <div class="card__title">New job</div>
      <div class="field-row">
        <div class="field">
          <label class="field__label" for="jobName">Job name</label>
          <input id="jobName" class="input" formControlName="jobName" placeholder="Maria Santos 2026 T1 filing" />
        </div>
        <div class="field">
          <label class="field__label" for="clientId">Client id</label>
          <input id="clientId" class="input" formControlName="clientId" placeholder="C001" />
        </div>
        <div class="field">
          <label class="field__label" for="reportingPeriod">Reporting period</label>
          <input id="reportingPeriod" class="input" formControlName="reportingPeriod" placeholder="2026" />
        </div>
        <div class="field">
          <label class="field__label" for="dueDate">Due date</label>
          <input id="dueDate" class="input" type="date" formControlName="dueDate" />
        </div>
        <div class="field">
          <label class="field__label" for="assignedEmployee">Assigned to</label>
          <input id="assignedEmployee" class="input" formControlName="assignedEmployee" placeholder="Lester" />
        </div>
        <div class="field">
          <label class="field__label" for="serviceType">Service type</label>
          <input id="serviceType" class="input" formControlName="serviceType" placeholder="personal_tax" />
        </div>
      </div>
      <div class="row" style="margin-top: var(--space-4)">
        <button class="btn" type="submit" [disabled]="creating">{{ creating ? 'Creating…' : 'Create job' }}</button>
      </div>
    </form>

    <form [formGroup]="paymentForm" class="card" style="margin-top: var(--space-5)">
      <h2 class="card__title">Combined-payment allocation</h2>
      <p class="card__meta">
        Example 3: one payor covers several clients and years. Pick an issued invoice and a payment amount to see how
        the balance splits per client and tax year.
      </p>

      <div class="field-row">
        <div class="field">
          <label class="field__label" for="invoiceId">Invoice</label>
          <select id="invoiceId" class="select" [formControl]="invoiceControl">
            <option value="" disabled>Select an invoice</option>
            @for (invoice of invoices; track invoice.id) {
              <option [value]="invoice.id">
                {{ invoice.number }} — {{ invoice.billToName }} ({{ invoice.total | currency: 'CAD' : 'symbol' : '1.2-2' }})
              </option>
            }
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="payAmount">Payment amount</label>
          <input id="payAmount" class="input" type="number" formControlName="payAmount" step="0.01" />
        </div>
      </div>

      <div class="row" style="margin-top: var(--space-4)">
        <button class="btn" type="button" (click)="recordPayment()" [disabled]="applying">
          {{ applying ? 'Applying…' : 'Record payment and split' }}
        </button>
        @if (allocation) {
          <span class="badge">
            Paid {{ allocation.paymentTotal | currency: 'CAD' : 'symbol' : '1.2-2' }} · still owed
            {{ allocation.remaining | currency: 'CAD' : 'symbol' : '1.2-2' }} · unallocated
            {{ allocation.unallocated | currency: 'CAD' : 'symbol' : '1.2-2' }}
          </span>
        }
      </div>

      @if (allocation) {
        <table class="table" style="margin-top: var(--space-4)">
          <thead>
            <tr>
              <th scope="col">Client</th>
              <th scope="col">Tax year</th>
              <th scope="col" class="table--num">Charge</th>
              <th scope="col" class="table--num">Total</th>
              <th scope="col" class="table--num">Allocated</th>
              <th scope="col" class="table--num">Outstanding</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            @for (line of allocation.lines; track line.clientId + '-' + line.taxYear) {
              <tr>
                <td>{{ line.clientName ?? line.clientId }}</td>
                <td>{{ line.taxYear }}</td>
                <td class="table--num">{{ line.charge | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td class="table--num">{{ line.total | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td class="table--num">{{ line.total - line.outstanding | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td class="table--num">{{ line.outstanding | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td>
                  @if (line.status === 'paid') {
                    <span class="badge badge--ok">paid</span>
                  } @else {
                    <span class="badge badge--warn">partially_paid</span>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
        <p class="card__meta" style="margin-top: var(--space-3); margin-bottom: 0">
          Allocations follow the invoice order; a partial payment fills earlier client-years first.
        </p>
      }
    </form>

    <div class="card" style="margin-top: var(--space-5)">
      <h2 class="card__title">Jobs</h2>
      @if (jobs.length === 0) {
        <p class="empty">No jobs yet. Create one above.</p>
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
              <th scope="col">Next update</th>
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
                <td>
                  <select class="select select--small" [value]="job.status"
                    [disabled]="updating === job.id"
                    (change)="changeStatus(job, $event)"
                    [attr.aria-label]="'Status for ' + job.jobName">
                    @for (option of statuses; track option) {
                      <option [value]="option">{{ statusLabel(option) }}</option>
                    }
                  </select>
                </td>
                <td>{{ job.nextUpdateDate | date: 'yyyy-MM-dd' }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
})
export class JobsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(NonNullableFormBuilder);

  jobs: Job[] = [];
  invoices: Invoice[] = [];
  allocation: Allocation | null = null;
  error = '';
  creating = false;
  applying = false;

  readonly statuses: JobStatus[] = ['open', 'awaiting_info', 'in_progress', 'review', 'filed', 'invoiced', 'paid', 'archived'];

  readonly form = this.fb.group({
    jobName: ['', Validators.required],
    clientId: ['', Validators.required],
    reportingPeriod: [''],
    dueDate: [''],
    assignedEmployee: [''],
    serviceType: ['personal_tax'],
  });

  // Payment controls live in a separate form: sharing one form means the
  // $0 default in the payment section would invalidate the job form and keep
  // the create button disabled forever.
  readonly paymentForm = this.fb.group({
    payAmount: [0, [Validators.required, Validators.min(0.01)]],
  });

  readonly invoiceControl = new FormControl('', { nonNullable: true });

  ngOnInit(): void {
    this.api.jobs().subscribe((jobs) => (this.jobs = jobs));
    this.api.invoices().subscribe((invoices) => (this.invoices = invoices));
  }

  statusLabel(status: JobStatus): string {
    return STATUS_LABEL[status];
  }

  create(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error = 'Please complete the required fields marked below.';
      return;
    }
    const values = this.form.getRawValue() as NewJob;
    this.creating = true;
    this.api
      .createJob({
        clientId: values.clientId.trim(),
        jobName: values.jobName.trim(),
        reportingPeriod: values.reportingPeriod || undefined,
        dueDate: values.dueDate || undefined,
        assignedEmployee: values.assignedEmployee || 'Unassigned',
        serviceType: values.serviceType || 'personal_tax',
      })
      .subscribe({
        next: (job) => {
          this.creating = false;
          this.jobs = [job, ...this.jobs];
          this.form.reset();
          this.paymentForm.reset({ payAmount: 0 });
        },
        error: (err: HttpErrorResponse) => {
          this.creating = false;
          this.error = `Could not create the job (${err.status ?? 'network error'}).`;
        },
      });
  }

  updating: string | null = null;

  /**
   * Moves a job to a new status. The backend refuses backwards moves (and the
   * job must not leave the allowed forward path), so we surface the server's
   * message rather than silently failing.
   */
  changeStatus(job: Job, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const next = select.value as Job['status'];
    if (next === job.status) return;

    this.updating = job.id;
    this.error = '';
    this.api
      .patchJob(job.id, { status: next })
      .subscribe({
        next: (updated) => {
          this.updating = null;
          this.jobs = this.jobs.map((j) => (j.id === updated.id ? updated : j));
        },
        error: (err: HttpErrorResponse) => {
          this.updating = null;
          // Roll the select back so the UI does not claim a change the server refused.
          const index = this.jobs.findIndex((j) => j.id === job.id);
          if (index >= 0) this.jobs[index] = job;
          select.value = job.status;
          const serverMessage = err.error?.error?.message ?? '';
          this.error = `Could not update ${job.jobName}: ${serverMessage || err.status || 'network error'}`;
        },
      });
  }

  recordPayment(): void {
    const invoiceId = this.invoiceControl.value;
    const amount = Number(this.paymentForm.controls.payAmount.value);
    if (!invoiceId || !amount) return;
    this.applying = true;
    this.api
      .recordPayment(invoiceId, amount, 'bank_transfer', this.jobs[0]?.clientId)
      .subscribe({
        next: (invoice) => {
          this.applying = false;
          this.invoices = this.invoices.map((i) => (i.id === invoice.id ? invoice : i));
          this.api.allocation(invoice.id).subscribe((allocation) => (this.allocation = allocation));
        },
        error: (err: HttpErrorResponse) => {
          this.applying = false;
          this.error = `Could not record the payment (${err.status ?? 'network error'}): ${err.error?.error?.message ?? ''}`;
        },
      });
  }
}
