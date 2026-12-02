import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Layout-shaped loading placeholder used where the final layout is known
 * (tables, card lists, detail cards) instead of a full-page spinner. The
 * shimmer is decorative; a visually-hidden "Loading …" status carries the
 * meaning for assistive tech (and is what tests assert on). */
@Component({
  selector: 'app-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="visually-hidden" role="status">Loading {{ label() }}…</span>
    <div class="skeleton" [class]="'variant-' + variant()" aria-hidden="true">
      @for (row of rowsArray(); track $index) {
        <div class="row">
          @if (variant() === 'cards') {
            <span class="block media"></span>
            <span class="lines">
              <span class="bar w-40"></span>
              <span class="bar w-70"></span>
              <span class="bar w-55"></span>
            </span>
          } @else if (variant() === 'tiles') {
            <span class="block well"></span>
            <span class="lines">
              <span class="bar w-30 tall"></span>
              <span class="bar w-60"></span>
            </span>
          } @else {
            <span class="bar w-15"></span>
            <span class="bar w-25"></span>
            <span class="bar w-20"></span>
            <span class="bar w-30"></span>
          }
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .skeleton { display: flex; flex-direction: column; gap: var(--app-space-3); }
    .variant-table {
      gap: 0;
      background: var(--app-surface);
      border: 1px solid var(--app-border);
      border-radius: var(--app-radius-md);
      overflow: hidden;
    }
    .variant-table .row {
      display: flex;
      gap: var(--app-space-6);
      align-items: center;
      height: 52px;
      padding: 0 var(--app-space-4);
      border-bottom: 1px solid var(--app-border);
    }
    .variant-table .row:last-child { border-bottom: none; }
    .variant-cards .row, .variant-tiles .row {
      display: flex;
      gap: var(--app-space-4);
      align-items: center;
      padding: var(--app-space-4);
      background: var(--app-surface);
      border: 1px solid var(--app-border);
      border-radius: var(--app-radius-md);
    }
    .variant-tiles {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    }
    .lines { display: flex; flex-direction: column; gap: var(--app-space-2); flex: 1; }
    .bar, .block {
      display: block;
      border-radius: 6px;
      background: linear-gradient(90deg, #eef1f6 0%, #f6f8fb 50%, #eef1f6 100%);
      background-size: 200% 100%;
      animation: shimmer 1.4s ease-in-out infinite;
    }
    .bar { height: 12px; }
    .bar.tall { height: 22px; }
    .media { width: 72px; height: 72px; border-radius: var(--app-radius-sm); flex: none; }
    .well { width: 48px; height: 48px; border-radius: var(--app-radius-md); flex: none; }
    .w-15 { width: 15%; } .w-20 { width: 20%; } .w-25 { width: 25%; } .w-30 { width: 30%; }
    .w-40 { width: 40%; } .w-55 { width: 55%; } .w-60 { width: 60%; } .w-70 { width: 70%; }
    @keyframes shimmer {
      0% { background-position: 100% 0; }
      100% { background-position: -100% 0; }
    }
  `,
})
export class Skeleton {
  readonly variant = input<'table' | 'cards' | 'tiles'>('table');
  readonly rows = input(4);
  readonly label = input<string>('');

  protected readonly rowsArray = computed(() => Array.from({ length: this.rows() }));
}
