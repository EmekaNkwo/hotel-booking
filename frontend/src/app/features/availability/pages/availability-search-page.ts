import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';

import { AvailabilityStore } from '../store/availability.store';
import { AvailabilityResultsTable } from '../components/availability-results-table';
import { AvailabilitySearchResult } from '../models/availability-search.model';
import { Property } from '../models/property.model';
import { RoomType } from '../models/room-type.model';
import { Alert } from '../../../shared/ui/alert/alert';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { SearchBar, SearchSegment } from '../../../shared/ui/search-bar/search-bar';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** `/availability` — the primary A2 workflow entry point: search real
 * backend availability + pricing for a property/room-type/date-range. */
@Component({
  selector: 'app-availability-search-page',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    Alert,
    AvailabilityResultsTable,
    EmptyState,
    PageHeader,
    SearchBar,
    SearchSegment,
    Skeleton,
  ],
  providers: [provideNativeDateAdapter()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './availability-search-page.html',
  styleUrl: './availability-search-page.scss',
})
export class AvailabilitySearchPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  protected readonly store = inject(AvailabilityStore);
  private readonly router = inject(Router);
  private readonly firstField = viewChild<MatSelect>('firstField');

  /** The occupancy the current result was searched with (the form may be
   * edited afterwards) — shown in the results context line only. */
  protected readonly lastSearchGuests = signal('');

  protected readonly form = this.fb.nonNullable.group({
    property_id: [null as number | null, Validators.required],
    room_type_id: [null as number | null, Validators.required],
    start: [null as Date | null, Validators.required],
    end: [null as Date | null, Validators.required],
    quantity: [1, [Validators.required, Validators.min(1)]],
    adults: [1, [Validators.required, Validators.min(1)]],
    children: [0, [Validators.required, Validators.min(0)]],
  });

  private readonly formValue = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  protected readonly dateRangeInvalid = computed(() => {
    const { start, end } = this.formValue();
    return !!start && !!end && end.getTime() <= start.getTime();
  });

  protected readonly searchDisabled = computed(() => {
    const v = this.formValue();
    return (
      this.store.loading() ||
      this.dateRangeInvalid() ||
      !v.property_id ||
      !v.room_type_id ||
      !v.start ||
      !v.end ||
      !v.quantity ||
      v.quantity < 1
    );
  });

  ngOnInit(): void {
    void this.store.loadReferenceData();
  }

  search(): void {
    if (this.searchDisabled()) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.lastSearchGuests.set(
      `${v.adults} ${v.adults === 1 ? 'adult' : 'adults'}, ${v.children} ${v.children === 1 ? 'child' : 'children'}`,
    );
    void this.store.search({
      property_id: v.property_id!,
      room_type_id: v.room_type_id!,
      start: toIsoDate(v.start!),
      end: toIsoDate(v.end!),
      quantity: v.quantity,
      adults: v.adults,
      children: v.children,
    });
  }

  /** Reference-data lookups for display (names, max occupancy) — the
   * result itself only carries ids. */
  protected roomTypeFor(result: AvailabilitySearchResult): RoomType | null {
    return this.store.roomTypes().find((rt) => rt.id === result.room_type_id) ?? null;
  }

  protected propertyFor(result: AvailabilitySearchResult): Property | null {
    return this.store.properties().find((p) => p.id === result.property_id) ?? null;
  }

  protected modifySearch(): void {
    this.firstField()?.focus();
  }

  startReservation(): void {
    const result = this.store.result();
    if (!result || !result.sellable) {
      return;
    }
    void this.router.navigate(['/reservations/new'], {
      state: {
        property_id: result.property_id,
        room_type_id: result.room_type_id,
        start: result.start,
        end: result.end,
        quantity: result.quantity,
        adults: this.form.getRawValue().adults,
        children: this.form.getRawValue().children,
      },
    });
  }
}
