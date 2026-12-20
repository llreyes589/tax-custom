import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar__brand">
          <span class="sidebar__brand-mark" aria-hidden="true">RGB</span>
          <span>RGB Tax &amp; More</span>
        </div>
        <nav aria-label="Primary">
          <a class="sidebar__link" routerLink="/" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }">Overview</a>
          <a class="sidebar__link" routerLink="/summary" routerLinkActive="is-active">Tax summary</a>
          <a class="sidebar__link" routerLink="/invoices" routerLinkActive="is-active">Invoices</a>
          <a class="sidebar__link" routerLink="/invoices/new" routerLinkActive="is-active">Build invoice</a>
          <a class="sidebar__link" routerLink="/jobs" routerLinkActive="is-active">Jobs</a>
        </nav>
        <div class="sidebar__footer">
          Prototype data is in-memory and resets when the API restarts.
        </div>
      </aside>
      <main class="main">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [],
})
export class AppComponent {}
