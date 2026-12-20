import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Invoice, ServiceItem } from '../models';
import { ApiService } from '../core/api.service';

interface DraftLine {
  clientId: string;
  taxYear: number;
  serviceKey: string;
  description?: string;
}

@Component({
  selector: 'app-invoice-builder',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe],
  template: `
    <h1 class="page-title">Build an invoice</h1>
    <p class="page-subtitle">
      Pick predefined services and tax years. Descriptions and fees fill in automatically; GST is calculated per line.
      Example 3: one payor covering several clients and years on a single invoice.
    </p>

    @if (error) {
      <div class="error-banner" role="alert">{{ error }}</div>
    }

    @if (invoice) {
      <div class="card">
        <div class="row row--spread" style="margin-bottom: var(--space-4)">
          <div>
            <h2 class="card__title" style="margin: 0">{{ invoice.number }} (draft)</h2>
            <p class="card__meta" style="margin: 0">Billed to {{ invoice.billToName }}</p>
          </div>
          <div class="row">
            <span class="mono">Subtotal {{ invoice.subtotal | currency: 'CAD' : 'symbol' : '1.2-2' }}</span>
            <span class="mono">GST {{ invoice.gst | currency: 'CAD' : 'symbol' : '1.2-2' }}</span>
            <span class="mono">Total {{ invoice.total | currency: 'CAD' : 'symbol' : '1.2-2' }}</span>
          </div>
        </div>

        <table class="table">
          <thead>
            <tr>
              <th scope="col">Client</th>
              <th scope="col">Tax year</th>
              <th scope="col">Service</th>
              <th scope="col" class="table--num">Charge</th>
              <th scope="col" class="table--num">GST</th>
              <th scope="col" class="table--num">Total</th>
              <th scope="col"><span class="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            @for (line of invoice.lines; track $index) {
              <tr>
                <td>{{ line.clientId }}</td>
                <td>{{ line.taxYear }}</td>
                <td>{{ line.description }}</td>
                <td class="table--num">{{ line.charge | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td class="table--num">{{ line.taxAmount | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td class="table--num">{{ line.total | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td><button class="btn btn--ghost" type="button" (click)="removeLine($index)" [attr.aria-label]="'Remove line ' + ($index + 1)">Remove</button></td>
              </tr>
            }
          </tbody>
        </table>

        <div class="row" style="margin-top: var(--space-4)">
          <button class="btn" type="button" (click)="issue()" [disabled]="issuing">{{ issuing ? 'Issuing…' : 'Issue invoice' }}</button>
          @if (issuedId) {
            <span class="badge badge--ok">Issued as {{ issuedId }}</span>
          }
        </div>
        @if (issuedNumber) {
          <p class="card__meta" style="margin-top: var(--space-4); margin-bottom: 0">
            Invoice {{ issuedNumber }} is issued. Record a payment against it to split the total per client and tax year.
          </p>
        }
      </div>
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()" class="card">
        <div class="field-row">
          <div class="field">
            <label class="field__label" for="billTo">Bill to client id</label>
            <input id="billTo" class="input" formControlName="billToClientId" placeholder="C001" />
          </div>
          <div class="field">
            <label class="field__label" for="billToName">Bill to name</label>
            <input id="billToName" class="input" formControlName="billToName" placeholder="Maria Santos" />
          </div>
        </div>

        <fieldset style="border: none; padding: 0; margin: var(--space-5) 0">
          <legend class="field__label" style="margin-bottom: var(--space-2)">Invoice lines</legend>
          <table class="table">
            <thead>
              <tr>
                <th scope="col">Client</th>
                <th scope="col">Tax year</th>
                <th scope="col">Service</th>
                <th scope="col"><span class="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody>
              @for (line of lines.controls; track $index) {
                <tr>
                  <td><input class="input" [formControl]="line.controls.clientId" placeholder="C001" aria-label="Client id" /></td>
                  <td><input class="input" type="number" [formControl]="line.controls.taxYear" aria-label="Tax year" /></td>
                  <td>
                    <select class="select" [formControl]="line.controls.serviceKey" aria-label="Service">
                      <option value="" disabled selected>Select a service</option>
                      @for (service of services; track service.key) {
                        <option [value]="service.key">
                          {{ service.label }} — {{ service.baseFee | currency: 'CAD' : 'symbol' : '1.2-2' }}
                        </option>
                      }
                    </select>
                  </td>
                  <td><button class="btn btn--ghost" type="button" (click)="removeLine($index)" [disabled]="lines.length === 1">Remove</button></td>
                </tr>
              }
            </tbody>
          </table>
          <div class="row" style="margin-top: var(--space-3)">
            <button class="btn btn--secondary" type="button" (click)="addLine()">Add line</button>
          </div>
        </fieldset>

        <div class="row" style="margin-top: var(--space-5)">
          <button class="btn" type="submit" [disabled]="form.invalid || submitting">{{ submitting ? 'Drafting…' : 'Create draft invoice' }}</button>
        </div>
        <p class="card__meta" style="margin-top: var(--space-3); margin-bottom: 0">
          Drafts are not issued and cannot be paid until you issue them.
        </p>
      </form>
    }
  `,
})
export class InvoiceBuilderComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  services: ServiceItem[] = [];
  invoice: Invoice | null = null;
  error = '';
  submitting = false;
  issuing = false;
  issuedId = '';
  issuedNumber = '';

  form: FormGroup<{
    billToClientId: FormControl<string>;
    billToName: FormControl<string>;
  }>;
  lines: FormArray<FormGroup<{ clientId: FormControl<string>; taxYear: FormControl<number>; serviceKey: FormControl<string> }>>;

  constructor() {
    this.form = this.fb.group({
      billToClientId: ['', Validators.required],
      billToName: ['', Validators.required],
    });
    this.lines = new FormArray([this.makeLine()]);
  }

  get linesControls(): FormArray<FormGroup<{ clientId: FormControl<string>; taxYear: FormControl<number>; serviceKey: FormControl<string> }>> {
    return this.lines;
  }

  ngOnInit(): void {
    this.api.services().subscribe({
      next: (services) => (this.services = services),
      error: (err: HttpErrorResponse) => {
        this.services = [];
        this.error = `Could not load the service catalogue (${err.status ?? 'network error'}).`;
      },
    });
  }

  makeLine(): FormGroup<{ clientId: FormControl<string>; taxYear: FormControl<number>; serviceKey: FormControl<string> }> {
    return this.fb.group({
      clientId: ['C001', Validators.required],
      taxYear: [2026, [Validators.required, Validators.min(2000)]],
      serviceKey: ['personal_multiple_t4', Validators.required],
    });
  }

  get linesArray(): FormArray<FormGroup<{ clientId: FormControl<string>; taxYear: FormControl<number>; serviceKey: FormControl<string> }>> {
    return this.lines;
  }

  addLine(): void {
    this.lines.push(this.makeLine());
  }

  removeLine(index: number): void {
    this.lines.removeAt(index);
  }

  submit(): void {
    if (this.form.invalid || this.linesArray.length === 0) return;
    this.submitting = true;
    this.error = '';

    const lines = this.linesArray.controls.map((line) => ({
      clientId: line.controls.clientId.value.trim(),
      taxYear: line.controls.taxYear.value,
      serviceKey: line.controls.serviceKey.value,
    }));

    this.api
      .draftInvoice({
        billToClientId: this.form.controls.billToClientId.value.trim(),
        billToName: this.form.controls.billToName.value.trim(),
        lines,
      })
      .subscribe({
        next: (draft) => {
          this.submitting = false;
          this.invoice = draft;
        },
        error: (err: HttpErrorResponse) => {
          this.submitting = false;
          this.error = `Could not create the draft (${err.status ?? 'network error'}): ${err.error?.error?.message ?? ''}`;
        },
      });
  }

  issue(): void {
    if (!this.invoice) return;
    this.issuing = true;
    this.api.issueInvoice(this.invoice.id).subscribe({
      next: (issued) => {
        this.issuing = false;
        this.issuedId = issued.id;
        this.issuedNumber = issued.number;
        this.invoice = issued;
      },
      error: (err: HttpErrorResponse) => {
        this.issuing = false;
        this.error = `Could not issue (${err.status ?? 'network error'}): ${err.error?.error?.message ?? ''}`;
      },
    });
  }

  goBack(): void {
    void this.router.navigate(['/invoices']);
  }
}
