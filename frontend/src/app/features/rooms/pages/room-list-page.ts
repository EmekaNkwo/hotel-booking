import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';

import { RoomStore } from '../store/room.store';
import { RoomStatusBadge } from '../components/room-status-badge';
import { Room, RoomOperationalState } from '../models/room.model';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { Pagination } from '../../../shared/ui/pagination/pagination';
import { Alert } from '../../../shared/ui/alert/alert';
import { FilterPanel } from '../../../shared/ui/filter-panel/filter-panel';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { StatusTone, getStatusPresentation } from '../../../shared/ui/status/status-presentation';

const VIEW_MODE_KEY = 'rooms.viewMode';

type ViewMode = 'board' | 'table';

interface RoomGroup {
  id: number;
  name: string;
  rooms: Room[];
}

/** Per-viewer display preference only (never business or auth state);
 * storage may be unavailable (private mode), so failures fall back. */
function readViewMode(): ViewMode {
  try {
    return localStorage.getItem(VIEW_MODE_KEY) === 'table' ? 'table' : 'board';
  } catch {
    return 'board';
  }
}

const OPERATIONAL_STATES: RoomOperationalState[] = [
  'vacant_clean', 'vacant_dirty', 'occupied_clean', 'occupied_dirty',
  'out_of_service', 'out_of_order', 'cleaning', 'inspected',
];

/** `/rooms` — the operational room board. Filtering is entirely
 * server-side (`?property_id=`, `?room_type_id=`, `?operational_state=`,
 * apps/rooms/api) — every filter change re-issues the list request rather
 * than filtering a downloaded dataset in the browser. */
@Component({
  selector: 'app-room-list-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
    RoomStatusBadge,
    EmptyState,
    Pagination,
    MatIconModule,
    Alert,
    FilterPanel,
    PageHeader,
    Skeleton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './room-list-page.html',
  styleUrl: './room-list-page.scss',
})
export class RoomListPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  protected readonly store = inject(RoomStore);
  protected readonly operationalStates = OPERATIONAL_STATES;
  protected readonly columns = ['code', 'room_type', 'operational_state', 'assignment', 'actions'];

  protected readonly filterForm = this.fb.nonNullable.group({
    property_id: [null as number | null],
    room_type_id: [null as number | null],
    operational_state: [null as RoomOperationalState | null],
  });

  private readonly filterValue = toSignal(this.filterForm.valueChanges, {
    initialValue: this.filterForm.getRawValue(),
  });

  ngOnInit(): void {
    void this.store.loadReferenceData();
    void this.store.loadList();
  }

  applyFilters(): void {
    const v = this.filterForm.getRawValue();
    void this.store.loadList({
      property_id: v.property_id ?? undefined,
      room_type_id: v.room_type_id ?? undefined,
      operational_state: v.operational_state ?? undefined,
    });
  }

  clearFilters(): void {
    this.filterForm.reset({ property_id: null, room_type_id: null, operational_state: null });
    void this.store.loadList({});
  }

  protected readonly viewMode = signal<ViewMode>(readViewMode());

  /** The current page's rooms grouped by room type for the board view —
   * a purely presentational grouping of what the server returned. */
  protected readonly roomGroups = computed<RoomGroup[]>(() => {
    // Keyed by room type id: two properties may each define a same-named type.
    const groups = new Map<number, RoomGroup>();
    for (const room of this.store.list()) {
      const { id, name } = room.room_type;
      const existing = groups.get(id);
      groups.set(id, { id, name, rooms: [...(existing?.rooms ?? []), room] });
    }
    return Array.from(groups.values());
  });

  protected readonly activeFilterCount = computed(() => {
    const v = this.filterValue();
    return [v.property_id, v.room_type_id, v.operational_state].filter((f) => !!f).length;
  });

  protected setViewMode(mode: ViewMode): void {
    this.viewMode.set(mode);
    try {
      localStorage.setItem(VIEW_MODE_KEY, mode);
    } catch {
      // Storage unavailable: the choice still applies for this visit.
    }
  }

  protected stateLabel(state: RoomOperationalState): string {
    return getStatusPresentation(state).label;
  }

  protected toneOf(state: RoomOperationalState): StatusTone {
    return getStatusPresentation(state).tone;
  }

  protected readonly hasActiveFilters = computed(() => {
    const v = this.filterValue();
    return !!(v.property_id || v.room_type_id || v.operational_state);
  });
}
