import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

import { IconWell } from '../icon-well/icon-well';

/** One field of a segmented search bar: tinted icon well + a projected
 * `mat-form-field` (use `appearance="fill" floatLabel="always"
 * subscriptSizing="dynamic"` so the label sits small above the value). */
@Component({
  selector: 'app-search-segment',
  imports: [IconWell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'search-segment', '[class.search-segment--narrow]': 'narrow()' },
  template: `
    <app-icon-well [icon]="icon()" size="md" />
    <div class="search-segment-field" [class.search-segment-field--pair]="pair()"><ng-content /></div>
  `,
})
export class SearchSegment {
  readonly icon = input.required<string>();
  readonly narrow = input(false);
  /** Two related fields side by side in one segment (e.g. adults + children). */
  readonly pair = input(false);
}

/** The segmented search bar (availability, guest search): one white
 * elevated bar split into fields, ending in a solid primary submit button
 * projected via `[searchSubmit]`. Collapses to a 2-column grid on tablet
 * and stacked fields on phones (container queries on the bar's own width). Material form-field tokens are overridden
 * only inside the bar, through the supported override API. */
@Component({
  selector: 'app-search-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'search-bar-container' },
  template: `
    <div class="search-bar">
      <div class="search-bar-fields"><ng-content select="app-search-segment" /></div>
      <div class="search-bar-submit"><ng-content select="[searchSubmit]" /></div>
    </div>
  `,
  styles: `
    @use '@angular/material' as mat;

    .search-bar {
      @include mat.form-field-overrides((
        filled-container-color: transparent,
        filled-active-indicator-color: transparent,
        filled-hover-active-indicator-color: transparent,
        filled-focus-active-indicator-color: transparent,
        filled-active-indicator-height: 0,
        filled-focus-active-indicator-height: 0,
        hover-state-layer-opacity: 0,
        focus-state-layer-opacity: 0,
        filled-label-text-color: var(--app-text-secondary),
        filled-focus-label-text-color: var(--app-primary),
        filled-label-text-weight: 500,
        filled-input-text-color: var(--app-text),
        container-text-weight: 600,
        filled-with-label-container-padding-top: 22px,
        filled-with-label-container-padding-bottom: 6px,
        container-height: 52px,
      ));

      display: flex;
      align-items: stretch;
      gap: var(--app-space-2);
      padding: var(--app-space-2);
      background: var(--app-surface);
      border: 1px solid var(--app-border);
      border-radius: var(--app-radius-md);
      box-shadow: var(--app-shadow-md);
    }

    .search-bar-fields {
      display: flex;
      flex: 1 1 auto;
      min-width: 0;
    }

    .search-segment {
      display: flex;
      align-items: center;
      gap: var(--app-space-2);
      flex: 1 1 180px;
      min-width: 0;
      padding: var(--app-space-1) var(--app-space-2);
      border-radius: var(--app-radius-sm);
      position: relative;
      transition: background-color var(--app-duration) var(--app-ease);

      & + .search-segment::before {
        content: '';
        position: absolute;
        left: 0;
        top: 12px;
        bottom: 12px;
        border-left: 1px solid var(--app-border);
      }

      &:focus-within {
        background: var(--app-primary-tint);
      }

      &:focus-within::before,
      &:focus-within + .search-segment::before {
        border-color: transparent;
      }
    }

    .search-segment--narrow {
      flex: 0 1 120px;
    }

    .search-segment-field {
      flex: 1 1 auto;
      min-width: 0;

      .mat-mdc-form-field {
        width: 100%;
      }

      .mat-mdc-text-field-wrapper {
        padding: 0 4px;
      }
    }

    .search-bar-submit {
      display: flex;
      align-items: center;

      .mat-mdc-button-base {
        height: 52px;
        padding: 0 24px;
      }
    }

    .search-bar-container {
      container-type: inline-size;
      display: block;
    }

    .search-segment-field--pair {
      display: flex;
      gap: var(--app-space-2);
    }

    /* Collapse by the bar's own width (container query), not the viewport:
       the same bar sits in pages of different widths. */
    @container (max-width: 1320px) {
      .search-bar {
        flex-direction: column;
      }
      .search-bar-fields {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--app-space-1);
      }
      .search-segment + .search-segment::before {
        display: none;
      }
      .search-segment {
        border: 1px solid var(--app-border);
      }
      .search-bar-submit .mat-mdc-button-base {
        width: 100%;
      }
    }

    @container (max-width: 720px) {
      .search-bar-fields {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @container (max-width: 460px) {
      .search-bar-fields {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class SearchBar {}
