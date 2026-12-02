import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The product mark + wordmark ("Lodgeline") — an original mark used by the
 * shell top bar and the login screen. Decorative SVG; the wordmark text is
 * the accessible name. */
@Component({
  selector: 'app-brand-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': '"brand-mark size-" + size()' },
  template: `
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" />
      <path d="M9 22V10l7 5 7-5v12" />
      <path d="M9 22h14" />
    </svg>
    <span class="brand-text">
      <span class="brand-name">Lodgeline</span>
      <span class="brand-sub">Hospitality Management Platform</span>
    </span>
  `,
  styles: `
    :host { display: inline-flex; align-items: center; gap: 10px; min-width: 0; color: var(--app-text); }
    svg { display: block; width: 32px; height: 32px; flex: none; }
    rect { fill: var(--app-primary); }
    path { fill: none; stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
    .brand-text { display: flex; flex-direction: column; line-height: 1.15; min-width: 0; }
    .brand-name { font-size: 1.05rem; font-weight: 700; letter-spacing: -0.01em; }
    .brand-sub { font-size: 0.72rem; color: var(--app-text-muted); white-space: nowrap; }
    :host(.size-lg) svg { width: 40px; height: 40px; }
    :host(.size-lg) .brand-name { font-size: 1.35rem; }
    :host(.size-lg) .brand-sub { font-size: 0.8rem; }
    @media (max-width: 1199px) {
      :host(.size-md) .brand-sub { display: none; }
    }
  `,
})
export class BrandMark {
  readonly size = input<'md' | 'lg'>('md');
}
