import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { ApiError } from '../../models/api-error.model';
import { Alert } from './alert';

/** The shared failed-command pattern. Always shows the backend's own
 * message. A 409 is rendered as the distinct, calm conflict pattern (amber,
 * "Conflicts with the current state", "Reload latest") because the server
 * state no longer allows the command (someone else acted first, or nothing
 * eligible remains) — the fix is to look at the latest server state, never
 * to auto-retry. Anything else is a red error with an optional refresh.
 * Reload always re-fetches; it never resubmits. */
@Component({
  selector: 'app-action-error',
  imports: [Alert, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-alert
      [tone]="isConflict() ? 'warning' : 'error'"
      [title]="isConflict() ? 'Conflicts with the current state' : context()"
      [message]="error().message"
    >
      @if (showReload()) {
        <button alertActions mat-stroked-button type="button" (click)="reload.emit()">
          <mat-icon fontIcon="refresh" aria-hidden="true" />
          {{ isConflict() ? 'Reload latest' : 'Refresh' }}
        </button>
      }
    </app-alert>
  `,
})
export class ActionError {
  readonly error = input.required<ApiError>();
  /** Optional prefix for non-conflict errors, e.g. "Line 2". */
  readonly context = input<string>('');
  readonly showReload = input(true);
  readonly reload = output<void>();

  protected readonly isConflict = computed(() => this.error().status === 409);
}
