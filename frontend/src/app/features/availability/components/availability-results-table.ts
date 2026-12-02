import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { AvailabilitySearchResult } from '../models/availability-search.model';
import { Property } from '../models/property.model';
import { RoomType } from '../models/room-type.model';
import { MoneyPipe } from '../../../shared/ui/money/money.pipe';

interface NightRow {
  night: string;
  remaining: number;
}

interface AttributeEntry {
  key: string;
  value: string;
}

/** The single availability result as a horizontal result card: an
 * initials/icon media slot (no imagery), room type + metadata, remaining
 * units per night, and the backend's own price breakdown with the primary
 * action on the right. Renders exactly what the API returned — no
 * client-side pricing or availability computation. The selector keeps its
 * original (table-era) name so routes/tests referencing it are unchanged. */
@Component({
  selector: 'app-availability-results-table',
  imports: [MatButtonModule, MatIconModule, MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './availability-results-table.html',
  styleUrl: './availability-results-table.scss',
})
export class AvailabilityResultsTable {
  readonly result = input.required<AvailabilitySearchResult>();
  readonly roomType = input<RoomType | null>(null);
  readonly property = input<Property | null>(null);
  readonly reserve = output<void>();

  protected readonly nightRows = computed<NightRow[]>(() =>
    Object.entries(this.result().remaining_by_date)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([night, remaining]) => ({ night, remaining })),
  );

  /** Up to two letters from the room type's code/name for the media slot. */
  protected readonly initials = computed(() => {
    const source = this.roomType()?.code || this.roomType()?.name || 'RT';
    return source.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
  });

  /** The room type's own `attributes` (whatever the backend stores, e.g.
   * view/bed), shown only when the value is a plain scalar. */
  protected readonly attributeEntries = computed<AttributeEntry[]>(() =>
    Object.entries(this.roomType()?.attributes ?? {})
      .filter(([, v]) => ['string', 'number', 'boolean'].includes(typeof v))
      .map(([key, v]) => ({ key: key.replace(/_/g, ' '), value: String(v) })),
  );
}
