import { DatePipe, formatDate } from '@angular/common';
import { ChangeDetectionStrategy, Component, LOCALE_ID, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { DashboardStore } from '../store/dashboard.store';
import { KpiTile } from '../components/kpi-tile';
import { RoomOperationalState } from '../../rooms/models/room.model';
import { HousekeepingTaskStatus } from '../../housekeeping/models/housekeeping-task.model';
import { Alert } from '../../../shared/ui/alert/alert';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { StatusChip } from '../../../shared/ui/status/status-chip';

/** Display order for the per-state count lists — the same backend enums
 * `DashboardStore` already counts; nothing beyond them is shown. */
const ROOM_STATE_ORDER: readonly RoomOperationalState[] = [
  'vacant_clean', 'inspected', 'vacant_dirty', 'cleaning',
  'occupied_clean', 'occupied_dirty', 'out_of_service', 'out_of_order',
];
const TASK_STATUS_ORDER: readonly HousekeepingTaskStatus[] = [
  'planned', 'assigned', 'in_progress', 'quality_check', 'verified', 'defect',
];

/** `/dashboard` — the default route. Composes existing feature APIs
 * (Reservations, Bookings, Rooms, Housekeeping, Notifications) read-only
 * through `DashboardStore`; it owns no business state and performs no
 * mutation. Each panel (and each KPI tile) loads and fails independently.
 *
 * Panels are not `@defer`-ed: they pull in no heavy dependencies, and
 * every one of them is backed by a request `loadAll()` already makes. */
@Component({
  selector: 'app-dashboard-page',
  imports: [
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    Alert,
    KpiTile,
    PageHeader,
    Skeleton,
    StatusChip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
})
export class DashboardPage implements OnInit {
  protected readonly store = inject(DashboardStore);

  protected readonly roomStates = ROOM_STATE_ORDER;
  protected readonly taskStatuses = TASK_STATUS_ORDER;
  protected readonly today = formatDate(new Date(), 'EEEE, d MMMM y', inject(LOCALE_ID));

  ngOnInit(): void {
    void this.store.loadAll();
  }

  refresh(): void {
    void this.store.loadAll();
  }
}
