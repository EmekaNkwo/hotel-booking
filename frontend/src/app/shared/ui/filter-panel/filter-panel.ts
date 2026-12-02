import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

let nextId = 0;

/** Filter sidebar: header with a "Clear all" link, projected filter groups,
 * and a full-width primary "Apply" submit button. Place it inside the
 * page's filter `<form>` — the Apply button is `type="submit"`, so the
 * form's own `(ngSubmit)` handler (and server-side filtering) is unchanged.
 *
 * On screens below 1024px the body collapses behind a "Filters" disclosure
 * toggle (keyboard-operable, `aria-expanded`), acting as the drawer. */
@Component({
  selector: 'app-filter-panel',
  imports: [MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="filter-panel" [class.is-open]="open()" [attr.aria-labelledby]="headingId">
      <div class="filter-header">
        <h2 [id]="headingId">
          <mat-icon fontIcon="tune" aria-hidden="true" />
          <span>Filters</span>
          @if (activeCount() > 0) {
            <span class="filter-count tabular">{{ activeCount() }}</span>
          }
        </h2>
        @if (activeCount() > 0) {
          <button type="button" class="clear-link" (click)="clear.emit()">Clear all</button>
        }
        <button
          type="button"
          class="toggle"
          [attr.aria-expanded]="open()"
          [attr.aria-controls]="bodyId"
          (click)="open.set(!open())"
        >
          <span class="visually-hidden">{{ open() ? 'Hide filters' : 'Show filters' }}</span>
          <mat-icon [fontIcon]="open() ? 'expand_less' : 'expand_more'" aria-hidden="true" />
        </button>
      </div>
      <div class="filter-body" [id]="bodyId">
        <ng-content />
        <button mat-flat-button type="submit" class="apply">Apply</button>
      </div>
    </section>
  `,
  styles: `
    .filter-panel {
      background: var(--app-surface);
      border: 1px solid var(--app-border);
      border-radius: var(--app-radius-md);
      box-shadow: var(--app-shadow-sm);
      position: sticky;
      top: 0;
    }
    .filter-header {
      display: flex;
      align-items: center;
      gap: var(--app-space-2);
      padding: var(--app-space-4) var(--app-space-5);
      border-bottom: 1px solid var(--app-border);
    }
    h2 {
      display: flex;
      align-items: center;
      gap: var(--app-space-2);
      flex: 1;
      font: var(--mat-sys-title-medium);
      font-weight: 600;
    }
    h2 mat-icon { color: var(--app-primary); }
    .filter-count {
      display: inline-grid;
      place-items: center;
      min-width: 22px;
      height: 22px;
      padding: 0 6px;
      border-radius: var(--app-radius-pill);
      background: var(--app-primary);
      color: var(--app-on-primary);
      font: var(--mat-sys-label-small);
      font-weight: 700;
    }
    .clear-link {
      border: 0;
      background: none;
      padding: 8px 4px;
      color: var(--app-primary);
      font: var(--mat-sys-label-large);
      font-weight: 600;
      cursor: pointer;
      border-radius: var(--app-radius-sm);
    }
    .clear-link:hover { text-decoration: underline; }
    .toggle {
      display: none;
      border: 1px solid var(--app-border);
      background: var(--app-surface);
      border-radius: var(--app-radius-sm);
      width: 44px;
      height: 44px;
      align-items: center;
      justify-content: center;
      color: var(--app-text);
      cursor: pointer;
    }
    .filter-body {
      display: flex;
      flex-direction: column;
      gap: var(--app-space-2);
      padding: var(--app-space-5);
    }
    .apply { width: 100%; margin-top: var(--app-space-2); }
    @media (max-width: 1023px) {
      .filter-panel { position: static; }
      .toggle { display: inline-flex; }
      .filter-panel:not(.is-open) .filter-header { border-bottom: none; }
      .filter-panel:not(.is-open) .filter-body { display: none; }
    }
  `,
})
export class FilterPanel {
  /** How many filters are currently applied (drives the badge + Clear all). */
  readonly activeCount = input(0);
  readonly clear = output<void>();

  protected readonly open = signal(false);
  protected readonly headingId = `filter-panel-heading-${nextId}`;
  protected readonly bodyId = `filter-panel-body-${nextId++}`;
}
