import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { BookingStore } from '../store/booking.store';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { Pagination } from '../../../shared/ui/pagination/pagination';
import { Alert } from '../../../shared/ui/alert/alert';
import { MoneyPipe } from '../../../shared/ui/money/money.pipe';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { StatusChip } from '../../../shared/ui/status/status-chip';

/** `/bookings` — a dense operational list using the real
 * `GET /api/bookings/` (apps/bookings/api, A0). No client-side filtering
 * over an unbounded dataset — only the `?status=` the backend supports;
 * pagination is server-driven via `store.nextPage()`/`previousPage()` (R1.1). */
@Component({
  selector: 'app-booking-list-page',
  imports: [
    RouterLink,
    MatTableModule,
    EmptyState,
    Pagination,
    MatIconModule,
    Alert,
    MoneyPipe,
    PageHeader,
    Skeleton,
    StatusChip,
    MatButtonModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './booking-list-page.html',
  styleUrl: './booking-list-page.scss',
})
export class BookingListPage implements OnInit {
  protected readonly store = inject(BookingStore);
  protected readonly columns = [
    'booking_ref',
    'aggregate_status',
    'arrival_date',
    'departure_date',
    'total',
    'lines',
    'actions',
  ];

  ngOnInit(): void {
    void this.store.loadList();
  }
}
