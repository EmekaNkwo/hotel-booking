import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** R1.1: the shared pager control for every paginated list screen —
 * Previous/Next only (no jump-to-page), driven entirely by the backend's
 * own `next`/`previous` presence (never a locally-computed page count, and
 * never a hardcoded PAGE_SIZE) so it can never desync from what the server
 * actually has. `count` is shown for orientation only.
 *
 * Visual: square prev/next buttons around the current page, filled in
 * primary. No numbered page range is rendered because the total page count
 * is deliberately never derived client-side. Chevrons are inline SVG so the
 * buttons' text is exactly "Previous"/"Next". */
@Component({
  selector: 'app-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="pagination" aria-label="Pagination">
      <span class="pagination-summary tabular">{{ count() }} total</span>
      <div class="pager">
        <button
          type="button"
          class="pager-button"
          [disabled]="!hasPrevious()"
          (click)="previous.emit()"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          <span class="pager-label">Previous</span>
        </button>
        <span class="pager-current tabular" aria-hidden="true">{{ page() }}</span>
        <span class="visually-hidden" aria-live="polite">Page {{ page() }}</span>
        <button type="button" class="pager-button" [disabled]="!hasNext()" (click)="next.emit()">
          <span class="pager-label">Next</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>
    </nav>
  `,
  styles: `
    .pagination {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--app-space-4);
      flex-wrap: wrap;
      padding: var(--app-space-2) 0;
      font: var(--mat-sys-body-medium);
      color: var(--app-text-secondary);
    }
    .pager {
      display: flex;
      align-items: center;
      gap: var(--app-space-2);
    }
    .pager-button,
    .pager-current {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      min-width: 40px;
      height: 40px;
      padding: 0 12px;
      border-radius: var(--app-radius-sm);
      font: var(--mat-sys-label-large);
      font-weight: 600;
    }
    .pager-button {
      border: 1px solid var(--app-border-strong);
      background: var(--app-surface);
      color: var(--app-text);
      cursor: pointer;
      transition: border-color var(--app-duration) var(--app-ease), color var(--app-duration) var(--app-ease);
    }
    .pager-button:hover:not(:disabled) {
      border-color: var(--app-primary);
      color: var(--app-primary);
    }
    .pager-button:disabled {
      color: var(--app-text-muted);
      background: var(--app-surface-muted);
      cursor: not-allowed;
      opacity: 0.7;
    }
    .pager-current {
      padding: 0;
      background: var(--app-primary);
      color: var(--app-on-primary);
    }
    svg {
      width: 18px;
      height: 18px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    @media (max-width: 479px) {
      .pager-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
      .pager-button { padding: 0; }
    }
  `,
})
export class Pagination {
  readonly count = input.required<number>();
  readonly page = input.required<number>();
  readonly hasNext = input.required<boolean>();
  readonly hasPrevious = input.required<boolean>();

  readonly next = output<void>();
  readonly previous = output<void>();
}
