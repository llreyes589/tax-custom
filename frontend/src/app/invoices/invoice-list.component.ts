import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Invoice } from '../models';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe],
  template: `
    <div class="row row--spread" style="margin-bottom: var(--space-1)">
      <div>
        <h1 class="page-title">Invoices</h1>
        <p class="page-subtitle">Invoices, payments and per-client balances. Example 2 and Example 3 from the requirements.</p>
      </div>
      <a class="btn" routerLink="/invoices/new">Build invoice</a>
    </div>

    @if (error) {
      <div class="error-banner" role="alert">{{ error }}</div>
    }

    @if (loading) {
      <div class="empty">Loading invoices…</div>
    } @else if (invoices.length === 0) {
      <div class="card">
        <p class="empty">No invoices yet. <a routerLink="/invoices/new">Build the first one</a>.</p>
      </div>
    } @else {
      @for (invoice of invoices; track invoice.id) {
        <div class="card">
          <div class="row row--spread">
            <div>
              <h2 class="card__title" style="margin: 0">{{ invoice.number }}</h2>
              <p class="card__meta" style="margin: 0">
                Billed to {{ invoice.billToName }} · issued {{ invoice.createdAt | date: 'yyyy-MM-dd' }} · {{ invoice.status }}
              </p>
            </div>
            <div class="row">
              <span class="badge" [class.badge--ok]="invoice.status === 'paid'">{{ invoice.status }}</span>
              <span class="mono">Total {{ invoice.total | currency: 'CAD' : 'symbol' : '1.2-2' }}</span>
            </div>
          </div>

          <table class="table" style="margin-top: var(--space-4)">
            <thead>
              <tr>
                <th scope="col">Client</th>
                <th scope="col">Tax year</th>
                <th scope="col">Service</th>
                <th scope="col" class="table--num">Charge</th>
                <th scope="col" class="table--num">GST</th>
                <th scope="col" class="table--num">Total</th>
                <th scope="col" class="table--num">Outstanding</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              @for (line of invoice.lines; track line.clientId + '-' + line.taxYear) {
                <tr>
                  <td>{{ line.clientName ?? line.clientId }}</td>
                  <td>{{ line.taxYear }}</td>
                  <td>{{ line.description }}</td>
                  <td class="table--num">{{ line.charge | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                  <td class="table--num">{{ line.taxAmount | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                  <td class="table--num">{{ line.total | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                  <td class="table--num">{{ (line.outstanding ?? 0) | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                  <td>
                    @if ((line.outstanding ?? 0) === 0) {
                      <span class="badge badge--ok">paid</span>
                    } @else if ((line.outstanding ?? 0) > 0) {
                      <span class="badge badge--warn">partially_paid</span>
                    } @else {
                      <span class="badge">—</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colspan="5">Totals</th>
                <td class="table--num">{{ invoice.total | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                <td class="table--num" colspan="2">—</td>
              </tr>
            </tfoot>
          </table>

          <div class="row" style="margin-top: var(--space-3)">
            <button class="btn btn--secondary btn--small" type="button" (click)="downloadPdf(invoice)" [disabled]="downloading === invoice.id">
              {{ downloading === invoice.id ? 'Preparing…' : 'Download PDF' }}
            </button>
            @if (invoice.status === 'draft' || invoice.status === 'issued' || invoice.status === 'partially_paid' || invoice.status === 'paid') {
              <a class="btn btn--ghost btn--small" routerLink="/summary">
                Client summary
              </a>
            }
          </div>
          @if (pdfError) {
            <p class="error-banner" role="alert" style="margin-top: var(--space-3)">{{ pdfError }}</p>
          }

          @if (invoice.payments.length) {
            <p class="card__meta" style="margin-top: var(--space-4); margin-bottom: 0">
              Payments:
              @for (p of invoice.payments; track p.id) {
                <span class="mono" style="margin-right: var(--space-3)">
                  {{ p.amount | currency: 'CAD' : 'symbol' : '1.2-2' }} via {{ p.method }} on {{ p.paidAt | date: 'yyyy-MM-dd' }}
                  @if (p.payorClientId) { (payor {{ p.payorClientId }}) }
                </span>
              }
            </p>
          }
        </div>
      }
    }
  `,
})
export class InvoiceListComponent implements OnInit {
  private readonly api = inject(ApiService);

  invoices: Invoice[] = [];
  loading = true;
  error = '';
  downloading: string | null = null;
  pdfError = '';

  downloadPdf(invoice: Invoice): void {
    this.downloading = invoice.id;
    this.pdfError = '';
    this.api.invoicePdf(invoice.id).subscribe({
      next: (blob) => {
        this.downloading = null;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `invoice-${invoice.number}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      },
      error: (err: HttpErrorResponse) => {
        this.downloading = null;
        this.pdfError = `Could not prepare the PDF for ${invoice.number} (${err.status ?? 'network error'}).`;
      },
    });
  }

  ngOnInit(): void {
    this.api.invoices().subscribe({
      next: (data) => {
        this.invoices = data;
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.error = `Could not load invoices (${err.status ?? 'network error'}).`;
        this.loading = false;
      },
    });
  }
}
