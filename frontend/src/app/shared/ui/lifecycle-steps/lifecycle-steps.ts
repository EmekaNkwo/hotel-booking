import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { getStatusPresentation } from '../status/status-presentation';

export interface LifecycleStep {
  readonly status: string;
  readonly label: string;
}

/** Horizontal lifecycle stepper positioned entirely by the backend's
 * current status: steps before the current one render as done, the current
 * one as active, later ones as upcoming. A status that isn't on the path
 * (e.g. `cancelled`, `expired`) renders the path muted with an "ended"
 * note quoting that status — nothing is inferred about what happens next. */
@Component({
  selector: 'app-lifecycle-steps',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="steps" [class.is-off-path]="currentIndex() < 0" [attr.aria-label]="ariaLabel()">
      @for (step of steps(); track step.status; let i = $index) {
        <li
          class="step"
          [class.done]="i < currentIndex()"
          [class.active]="i === currentIndex()"
          [attr.aria-current]="i === currentIndex() ? 'step' : null"
        >
          <span class="marker" aria-hidden="true">
            @if (i < currentIndex()) {
              <mat-icon fontIcon="check" />
            } @else {
              <span class="tabular">{{ i + 1 }}</span>
            }
          </span>
          <span class="label">{{ step.label }}</span>
        </li>
      }
    </ol>
    @if (currentIndex() < 0) {
      <p class="off-path">Lifecycle ended: <strong>{{ currentLabel() }}</strong></p>
    }
  `,
  styles: `
    .steps {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      align-items: flex-start;
    }
    .step {
      flex: 1 1 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      position: relative;
      text-align: center;
      min-width: 0;
      color: var(--app-text-muted);
    }
    .step + .step::before {
      content: '';
      position: absolute;
      top: 13px;
      right: 50%;
      width: 100%;
      height: 2px;
      background: var(--app-border);
      z-index: 0;
    }
    .step.done + .step::before,
    .step.done + .step.active::before { background: var(--app-primary); }
    .marker {
      position: relative;
      z-index: 1;
      display: inline-grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--app-surface);
      border: 2px solid var(--app-border-strong);
      font: var(--mat-sys-label-medium);
      font-weight: 700;
    }
    .marker mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .step.done .marker { background: var(--app-primary); border-color: var(--app-primary); color: var(--app-on-primary); }
    .step.active .marker { border-color: var(--app-primary); color: var(--app-primary); box-shadow: 0 0 0 4px var(--app-primary-tint); }
    .label { font: var(--mat-sys-label-medium); overflow-wrap: break-word; hyphens: auto; padding: 0 2px; }
    @media (max-width: 479px) {
      .label { font-size: 0.68rem; line-height: 1.25; }
      .marker { width: 24px; height: 24px; }
      .step + .step::before { top: 11px; }
    }
    .step.done .label { color: var(--app-text-secondary); }
    .step.active .label { color: var(--app-text); font-weight: 700; }
    /* Off-path (ended): muted neutral colours + dashed markers — not
       opacity, which would drop the labels below AA contrast. */
    .is-off-path .marker { border-style: dashed; color: var(--app-text-muted); }
    .is-off-path .step::before { background: var(--app-border) !important; }
    .off-path { margin: var(--app-space-3) 0 0; color: var(--app-text-secondary); font: var(--mat-sys-body-small); text-align: center; }
  `,
})
export class LifecycleSteps {
  readonly steps = input.required<readonly LifecycleStep[]>();
  readonly current = input.required<string>();
  readonly ariaLabel = input('Lifecycle progress');

  protected readonly currentIndex = computed(() =>
    this.steps().findIndex((s) => s.status === this.current()),
  );
  protected readonly currentLabel = computed(() => getStatusPresentation(this.current()).label);
}
