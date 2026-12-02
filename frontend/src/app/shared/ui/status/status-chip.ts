import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { getStatusPresentation } from './status-presentation';

/** Pill-shaped status chip: tinted background, icon and label — status is
 * never conveyed by colour alone. The backend's raw value is kept on
 * `data-status` (and is the only input), so the chip can never show a
 * status the server didn't return. */
@Component({
  selector: 'app-status-chip',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"status-chip tone-" + presentation().tone + (size() === "lg" ? " status-chip--lg" : "")',
    '[attr.data-status]': 'status()',
  },
  template: `<mat-icon aria-hidden="true" [fontIcon]="presentation().icon" /><span>{{
      presentation().label
    }}</span>`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      height: 24px;
      padding: 0 10px 0 7px;
      border-radius: var(--app-radius-pill);
      border: 1px solid var(--chip-border);
      background: var(--chip-bg);
      color: var(--chip-fg);
      font: var(--mat-sys-label-medium);
      font-weight: 600;
      white-space: nowrap;
      vertical-align: middle;
      max-width: 100%;
    }
    :host(.status-chip--lg) {
      height: 30px;
      padding: 0 12px 0 9px;
      font: var(--mat-sys-label-large);
      font-weight: 600;
    }
    mat-icon {
      width: 16px;
      height: 16px;
      font-size: 16px;
      flex: none;
    }
    :host(.status-chip--lg) mat-icon {
      width: 18px;
      height: 18px;
      font-size: 18px;
    }
    span {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    :host(.tone-success) {
      --chip-fg: var(--app-success);
      --chip-bg: var(--app-success-tint);
      --chip-border: var(--app-success-border);
    }
    :host(.tone-warning) {
      --chip-fg: var(--app-warning);
      --chip-bg: var(--app-warning-tint);
      --chip-border: var(--app-warning-border);
    }
    :host(.tone-danger) {
      --chip-fg: var(--app-danger);
      --chip-bg: var(--app-danger-tint);
      --chip-border: var(--app-danger-border);
    }
    :host(.tone-info) {
      --chip-fg: var(--app-info);
      --chip-bg: var(--app-info-tint);
      --chip-border: var(--app-info-border);
    }
    :host(.tone-neutral) {
      --chip-fg: var(--app-neutral);
      --chip-bg: var(--app-neutral-tint);
      --chip-border: var(--app-neutral-border);
    }
  `,
})
export class StatusChip {
  readonly status = input.required<string>();
  readonly size = input<'md' | 'lg'>('md');

  protected readonly presentation = computed(() => getStatusPresentation(this.status()));
}
