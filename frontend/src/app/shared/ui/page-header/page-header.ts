import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

/** The page header used on every screen: optional back link (when nested),
 * the page's single `<h1>`, a muted context line, and right-aligned
 * actions projected via `[actions]`. The back control is a link, not a
 * button — it navigates. Extra inline content (e.g. a status chip next to
 * the title) is projected via `[titleExtra]`. */
@Component({
  selector: 'app-page-header',
  imports: [MatIconModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-header">
      <div class="heading">
        @if (backLink(); as link) {
          <a class="back" [routerLink]="link" [attr.aria-label]="backLabel()">
            <mat-icon fontIcon="arrow_back" aria-hidden="true" />
          </a>
        }
        <div class="titles">
          <div class="title-row">
            <h1>{{ title() }}</h1>
            <ng-content select="[titleExtra]" />
          </div>
          @if (context()) {
            <p class="context">{{ context() }}</p>
          }
          <ng-content select="[context]" />
        </div>
      </div>
      <div class="actions">
        <ng-content select="[actions]" />
      </div>
    </header>
  `,
  styles: `
    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--app-space-4);
      flex-wrap: wrap;
    }
    .heading {
      display: flex;
      align-items: flex-start;
      gap: var(--app-space-3);
      min-width: 0;
      flex: 1 1 320px;
    }
    .back {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      flex: none;
      border-radius: var(--app-radius-sm);
      border: 1px solid var(--app-border);
      background: var(--app-surface);
      color: var(--app-text);
      transition: border-color var(--app-duration) var(--app-ease);
    }
    .back:hover {
      border-color: var(--app-primary);
      color: var(--app-primary);
    }
    .titles {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .title-row {
      display: flex;
      align-items: center;
      gap: var(--app-space-3);
      flex-wrap: wrap;
      min-height: 40px;
    }
    h1 {
      font: var(--mat-sys-headline-small);
      font-weight: 700;
      letter-spacing: -0.01em;
      overflow-wrap: anywhere;
    }
    .context {
      margin: 0;
      color: var(--app-text-secondary);
      font: var(--mat-sys-body-medium);
      font-variant-numeric: tabular-nums;
    }
    .actions {
      display: flex;
      align-items: center;
      gap: var(--app-space-2);
      flex-wrap: wrap;
    }
    .actions:empty {
      display: none;
    }
  `,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly context = input<string>('');
  readonly backLink = input<string | readonly unknown[] | null>(null);
  readonly backLabel = input<string>('Back');
}
