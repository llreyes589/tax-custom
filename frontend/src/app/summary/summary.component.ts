import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Invoice, TaxSummary } from '../models';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  template: `
    <h1 class="page-title">Client tax summary</h1>
    <p class="page-subtitle">Example 1: a client-friendly, printable summary generated from the return, showing only applicable claims.</p>

    @if (error) {
      <div class="error-banner" role="alert">{{ error }}</div>
    }

    @if (summary; as s) {
      <div class="card">
        <div class="row row--spread" style="margin-bottom: var(--space-1)">
          <h2 class="card__title" style="margin: 0">{{ s.client.name }} — {{ s.taxYear }} T1 review</h2>
          <span class="badge">Generated {{ s.generatedAt | date: 'yyyy-MM-dd HH:mm' }}</span>
        </div>
        <p class="card__meta" style="margin-top: 0">{{ s.client.province }} · illustrative mock-up with fictional client data</p>

        <h3 style="margin-top: var(--space-5)">Income slips</h3>
        <table class="table">
          <thead>
            <tr>
              <th scope="col">Type</th>
              <th scope="col">Issuer</th>
              <th scope="col" class="table--num">Amount</th>
            </tr>
          </thead>
          <tbody>
            @for (slip of s.income.lines; track slip.type + slip.issuer + slip.amount) {
              <tr>
                <td>{{ slip.type }}</td>
                <td>{{ slip.issuer }}</td>
                <td class="table--num">{{ slip.amount | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
              </tr>
            }
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colspan="2">Total income</th>
              <td class="table--num">{{ s.income.total | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
            </tr>
          </tfoot>
        </table>

        @if (s.deductions.length) {
          <h3 style="margin-top: var(--space-5)">Deductions</h3>
          <table class="table">
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col" class="table--num">Reported</th>
                <th scope="col" class="table--num">Applied</th>
                <th scope="col">Note</th>
              </tr>
            </thead>
            <tbody>
              @for (d of s.deductions; track d.key) {
                <tr>
                  <td>{{ d.label }}</td>
                  <td class="table--num">{{ d.reported | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                  <td class="table--num">{{ d.applied | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                  <td class="muted">{{ d.note ?? '—' }}</td>
                </tr>
              }
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total deductions</th>
                <td class="table--num" colspan="2">—</td>
                <td class="table--num">{{ s.totals.totalDeductions | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
              </tr>
            </tfoot>
          </table>
        }

        @if (s.credits.length) {
          <h3 style="margin-top: var(--space-5)">Credits and deductions</h3>
          <table class="table">
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col" class="table--num">Reported</th>
                <th scope="col" class="table--num">Eligible / applied</th>
                <th scope="col">Note</th>
              </tr>
            </thead>
            <tbody>
              @for (c of s.credits; track c.key) {
                <tr>
                  <td>{{ c.label }}</td>
                  <td class="table--num">{{ c.reported | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                  <td class="table--num">{{ c.applied | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                  <td class="muted">{{ c.note ?? '—' }}</td>
                </tr>
              }
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total credits</th>
                <td class="table--num" colspan="2">—</td>
                <td class="table--num">{{ s.totals.totalCredits | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
              </tr>
            </tfoot>
          </table>
        }

        @if (s.carryforwards.length) {
          <h3 style="margin-top: var(--space-5)">Carryforwards from prior years</h3>
          <table class="table">
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col" class="table--num">Amount carried forward</th>
                <th scope="col">Note</th>
              </tr>
            </thead>
            <tbody>
              @for (c of s.carryforwards; track c.key) {
                <tr>
                  <td>{{ c.label }}</td>
                  <td class="table--num">{{ c.reported | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                  <td class="muted">{{ c.note ?? '—' }}</td>
                </tr>
              }
            </tbody>
          </table>
        }

        @if (s.preparerNotes.length) {
          <div style="margin-top: var(--space-5)">
            <h3 style="margin-bottom: var(--space-2)">Preparer notes</h3>
            <ul class="muted" style="margin: 0; padding-left: var(--space-5); font-size: var(--text-sm)">
              @for (note of s.preparerNotes; track $index) {
                <li>{{ note }}</li>
              }
            </ul>
          </div>
        }

        @if (invoices.length) {
          <h3 style="margin-top: var(--space-5)">Invoice built from this return</h3>
          <table class="table">
            <thead>
              <tr>
                <th scope="col">Invoice</th>
                <th scope="col">Status</th>
                <th scope="col" class="table--num">Total</th>
                <th scope="col"></th>
              </tr>
            </thead>
            <tbody>
              @for (inv of invoices; track inv.id) {
                <tr>
                  <td>{{ inv.number }}</td>
                  <td><span class="badge">{{ inv.status }}</span></td>
                  <td class="table--num">{{ inv.total | currency: 'CAD' : 'symbol' : '1.2-2' }}</td>
                  <td class="row" style="justify-content: flex-end">
                    <button class="btn btn--secondary btn--small" type="button"
                      [disabled]="downloading === inv.id" (click)="downloadPdf(inv)">
                      {{ downloading === inv.id ? 'Preparing…' : 'Download PDF' }}
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
          @if (pdfError) {
            <p class="error-banner" role="alert" style="margin-top: var(--space-3)">{{ pdfError }}</p>
          }
        }

        <div class="row" style="margin-top: var(--space-5)">
          <button class="btn" type="button" (click)="print()">Print PDF</button>
          <button class="btn btn--secondary" type="button" (click)="send()">Send for client review</button>
        </div>
        <p class="card__meta" style="margin-top: var(--space-4); margin-bottom: 0">
          {{ s.estimateBasis }}
        </p>
      </div>
    }
  `,
})
export class SummaryComponent implements OnInit {
  private readonly api = inject(ApiService);

  summary: TaxSummary | null = null;
  error = '';
  /** The invoice for this client/year, so the summary can show what was built. */
  invoices: Invoice[] = [];
  downloading: string | null = null;
  pdfError = '';

  ngOnInit(): void {
    this.api.summary('C001', 2026).subscribe({
      next: (data) => (this.summary = data),
      error: (err: HttpErrorResponse) => {
        this.error = `Could not load the summary (${err.status ?? 'network error'}).`;
      },
    });

    // Show the invoice built for this client/year next to the summary, so the
    // return and the price for it are visible in one screen.
    this.api.invoicesForClient('C001', 2026).subscribe({
      next: (invoices) => (this.invoices = invoices),
      error: () => (this.invoices = []),
    });
  }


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

  print(): void {
    window.print();
  }

  send(): void {
    // Prototype: no real delivery channel is wired up.
    this.error = 'Prototype: client review delivery is not wired up yet. In production this would email the branded PDF.';
  }
}
