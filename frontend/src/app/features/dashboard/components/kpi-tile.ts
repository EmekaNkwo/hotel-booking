import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { IconWell, IconWellTone } from '../../../shared/ui/icon-well/icon-well';

/** One dashboard KPI tile (feature-strip style): tinted icon well, a large
 * tabular number, a label and a muted sub-line. The whole tile links to the
 * matching feature screen. `value` is always an authoritative backend
 * `count` (or a sum of them) composed by `DashboardStore` — never a page-1
 * length. While loading or failed, the number is replaced, never guessed. */
@Component({
  selector: 'app-kpi-tile',
  imports: [IconWell, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="tile" [routerLink]="link()">
      <app-icon-well [icon]="icon()" [tone]="tone()" size="lg" />
      <span class="body">
        <span class="label">{{ label() }}</span>
        @if (loading()) {
          <span class="value-skeleton" aria-hidden="true"></span>
          <span class="visually-hidden">Loading {{ label() }}…</span>
        } @else if (error()) {
          <span class="value value--error">—</span>
          <span class="sub sub--error">{{ error() }}</span>
        } @else {
          <span class="value tabular">{{ value() }}</span>
        }
        @if (sub() && !error()) {
          <span class="sub">{{ sub() }}</span>
        }
      </span>
    </a>
  `,
  styles: `
    .tile {
      display: flex;
      align-items: flex-start;
      gap: var(--app-space-4);
      height: 100%;
      box-sizing: border-box;
      padding: var(--app-space-5);
      background: var(--app-surface);
      border: 1px solid var(--app-border);
      border-radius: var(--app-radius-md);
      box-shadow: var(--app-shadow-sm);
      color: inherit;
      text-decoration: none;
      transition: border-color var(--app-duration) var(--app-ease), box-shadow var(--app-duration) var(--app-ease);
    }
    .tile:hover {
      border-color: var(--app-primary);
      box-shadow: var(--app-shadow-md);
    }
    .body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .label { font: var(--mat-sys-label-large); font-weight: 600; color: var(--app-text-secondary); }
    .value { font-size: 1.85rem; line-height: 1.15; font-weight: 700; color: var(--app-text); letter-spacing: -0.02em; }
    .value--error { color: var(--app-text-muted); }
    .value-skeleton { display: block; width: 56px; height: 30px; margin: 2px 0; border-radius: 6px; background: var(--app-neutral-tint); }
    .sub { font: var(--mat-sys-body-small); color: var(--app-text-muted); }
    .sub--error { color: var(--app-danger); overflow-wrap: anywhere; }
    @media (max-width: 599px) {
      .tile { flex-direction: column; gap: var(--app-space-2); padding: var(--app-space-4); }
      .value { font-size: 1.5rem; }
    }
  `,
})
export class KpiTile {
  readonly label = input.required<string>();
  readonly value = input<number | null>(null);
  readonly icon = input.required<string>();
  readonly tone = input<IconWellTone>('primary');
  readonly link = input.required<string>();
  readonly sub = input<string>('');
  readonly loading = input(false);
  readonly error = input<string | null>(null);
}
