import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export type AlertTone = 'error' | 'warning' | 'info' | 'success';

const ICONS: Record<AlertTone, string> = {
  error: 'error',
  warning: 'warning',
  info: 'info',
  success: 'check_circle',
};

/** Inline alert. The message is always the backend's own text (or a
 * caller-provided factual note) — never a generic replacement. Errors and
 * conflicts are announced assertively (`role="alert"`); info/success
 * politely (`role="status"`). Actions (e.g. "Reload latest") are projected.
 *
 * Conflict (409) usage: `tone="warning"` with a `title` and a reload
 * action that re-fetches from the server — never an automatic retry. */
@Component({
  selector: 'app-alert',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"alert tone-" + tone()',
    '[attr.role]': 'role()',
  },
  template: `
    <mat-icon class="alert-icon" aria-hidden="true" [fontIcon]="icon()" />
    <div class="alert-body">
      @if (title()) {
        <p class="alert-title">{{ title() }}</p>
      }
      <p class="alert-message">{{ message() }}</p>
      <ng-content />
    </div>
    <div class="alert-actions"><ng-content select="[alertActions]" /></div>
  `,
  styles: `
    :host {
      display: flex;
      align-items: flex-start;
      gap: var(--app-space-3);
      padding: var(--app-space-3) var(--app-space-4);
      border: 1px solid var(--alert-border);
      border-radius: var(--app-radius-sm);
      background: var(--alert-bg);
      color: var(--app-text);
    }
    .alert-icon { color: var(--alert-fg); flex: none; margin-top: 1px; }
    .alert-body { flex: 1 1 auto; min-width: 0; }
    .alert-title { margin: 0 0 2px; font-weight: 600; color: var(--alert-fg); }
    .alert-message { margin: 0; font: var(--mat-sys-body-medium); overflow-wrap: anywhere; }
    .alert-actions { display: flex; gap: var(--app-space-2); flex: none; align-self: center; }
    .alert-actions:empty { display: none; }
    :host(.tone-error) { --alert-fg: var(--app-danger); --alert-bg: var(--app-danger-tint); --alert-border: var(--app-danger-border); }
    :host(.tone-warning) { --alert-fg: var(--app-warning); --alert-bg: var(--app-warning-tint); --alert-border: var(--app-warning-border); }
    :host(.tone-info) { --alert-fg: var(--app-info); --alert-bg: var(--app-info-tint); --alert-border: var(--app-info-border); }
    :host(.tone-success) { --alert-fg: var(--app-success); --alert-bg: var(--app-success-tint); --alert-border: var(--app-success-border); }
    @media (max-width: 479px) {
      :host { flex-wrap: wrap; }
      .alert-actions { width: 100%; justify-content: flex-end; }
    }
  `,
})
export class Alert {
  readonly message = input.required<string>();
  readonly title = input<string>('');
  readonly tone = input<AlertTone>('error');

  protected readonly icon = computed(() => ICONS[this.tone()]);
  protected readonly role = computed(() =>
    this.tone() === 'error' || this.tone() === 'warning' ? 'alert' : 'status',
  );
}
