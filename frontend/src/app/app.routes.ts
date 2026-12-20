import { Routes } from '@angular/router';

import { DashboardComponent } from './dashboard/dashboard.component';
import { InvoiceBuilderComponent } from './invoices/invoice-builder.component';
import { InvoiceListComponent } from './invoices/invoice-list.component';
import { JobsComponent } from './jobs/jobs.component';
import { SummaryComponent } from './summary/summary.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent, title: 'Overview' },
  { path: 'summary', component: SummaryComponent, title: 'Tax summary' },
  { path: 'invoices', component: InvoiceListComponent, title: 'Invoices' },
  { path: 'invoices/new', component: InvoiceBuilderComponent, title: 'Build invoice' },
  { path: 'jobs', component: JobsComponent, title: 'Jobs' },
  { path: '**', redirectTo: '', pathMatch: 'full' },
];
