import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { StatusTone } from '../status/status-presentation';

export type IconWellTone = StatusTone | 'primary';

/** A tinted square holding a Material Symbol — used in search segments, KPI
 * tiles, result cards and empty states. Always decorative: the adjacent
 * text carries the meaning, so the icon is hidden from assistive tech. */
@Component({
  selector: 'app-icon-well',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class]': '"icon-well tone-" + tone() + " size-" + size()',
  },
  template: `<mat-icon [fontIcon]="icon()" />`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: none;
      border-radius: var(--app-radius-sm);
      background: var(--well-bg);
      color: var(--well-fg);
    }
    :host(.size-sm) { width: 32px; height: 32px; }
    :host(.size-md) { width: 40px; height: 40px; }
    :host(.size-lg) { width: 48px; height: 48px; border-radius: var(--app-radius-md); }
    :host(.size-xl) { width: 64px; height: 64px; border-radius: 16px; }
    :host(.size-sm) mat-icon { font-size: 18px; width: 18px; height: 18px; }
    :host(.size-lg) mat-icon { font-size: 26px; width: 26px; height: 26px; }
    :host(.size-xl) mat-icon { font-size: 32px; width: 32px; height: 32px; }
    :host(.tone-primary), :host(.tone-info) { --well-bg: var(--app-primary-tint); --well-fg: var(--app-primary); }
    :host(.tone-success) { --well-bg: var(--app-success-tint); --well-fg: var(--app-success); }
    :host(.tone-warning) { --well-bg: var(--app-warning-tint); --well-fg: var(--app-warning); }
    :host(.tone-danger) { --well-bg: var(--app-danger-tint); --well-fg: var(--app-danger); }
    :host(.tone-neutral) { --well-bg: var(--app-neutral-tint); --well-fg: var(--app-neutral); }
  `,
})
export class IconWell {
  readonly icon = input.required<string>();
  readonly tone = input<IconWellTone>('primary');
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
}
