import { Pipe, PipeTransform } from '@angular/core';

/** Formats a backend minor-units amount for display, e.g. `125000` +
 * `NGN` → `NGN 1,250.00` (locale-formatted).
 *
 * Display-only. Assumes a 2-decimal minor unit — true for every currency
 * the seed data uses (NGN/USD); the backend's PriceBreakdown carries no
 * decimal-places field, matching what the A0–A6 screens already assumed.
 * Never used to compute a price. */
@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  transform(minorUnits: number | null | undefined, currency: string | null | undefined): string {
    if (minorUnits === null || minorUnits === undefined || !currency) {
      return '—';
    }
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(
        minorUnits / 100,
      );
    } catch {
      // An unrecognised currency code must not break the page.
      return `${(minorUnits / 100).toFixed(2)} ${currency}`;
    }
  }
}
