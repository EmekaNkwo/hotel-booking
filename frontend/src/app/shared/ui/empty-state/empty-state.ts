import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { IconWell } from '../icon-well/icon-well';

/** Empty state: icon well, a one-line title, an optional explanation, and
 * a relevant next action projected as content (e.g. a link to search
 * availability). */
@Component({
  selector: 'app-empty-state',
  imports: [IconWell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="empty-state">
      <app-icon-well [icon]="icon()" size="xl" tone="primary" />
      <h2>{{ title() }}</h2>
      @if (description()) {
        <p>{{ description() }}</p>
      }
      <div class="empty-actions"><ng-content /></div>
    </div>
  `,
  styles: `
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--app-space-2);
      padding: var(--app-space-10) var(--app-space-6);
      background: var(--app-surface);
      border: 1px dashed var(--app-border-strong);
      border-radius: var(--app-radius-md);
      color: var(--app-text-secondary);
    }
    app-icon-well {
      margin-bottom: var(--app-space-2);
    }
    h2 {
      font: var(--mat-sys-title-medium);
      font-weight: 600;
      color: var(--app-text);
    }
    p {
      margin: 0;
      font: var(--mat-sys-body-medium);
      max-width: 46ch;
    }
    .empty-actions {
      margin-top: var(--app-space-3);
      display: flex;
      gap: var(--app-space-2);
      flex-wrap: wrap;
      justify-content: center;
    }
    .empty-actions:empty {
      display: none;
    }
  `,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly icon = input<string>('inbox');
}
