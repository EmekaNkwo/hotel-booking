import { DatePipe, JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';

import { ReservationStore } from '../store/reservation.store';
import { BookingStore } from '../../bookings/store/booking.store';
import { generateIdempotencyKey } from '../../../shared/utils/idempotency-key';
import { Reservation } from '../models/reservation.model';
import { ActionError } from '../../../shared/ui/alert/action-error';
import { Alert } from '../../../shared/ui/alert/alert';
import { LifecycleStep, LifecycleSteps } from '../../../shared/ui/lifecycle-steps/lifecycle-steps';
import { MoneyPipe } from '../../../shared/ui/money/money.pipe';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { StatusChip } from '../../../shared/ui/status/status-chip';
import { getStatusPresentation } from '../../../shared/ui/status/status-presentation';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { SnapshotFact, hasNestedValues, scalarFacts } from '../../../shared/utils/snapshot-facts';

const TERMINAL_STATUSES = new Set(['converted', 'expired', 'cancelled']);

/** The reservation's happy path, for the lifecycle stepper only — position
 * comes from the backend's current status; off-path statuses (expired,
 * cancelled) render as "ended". */
const RESERVATION_LIFECYCLE: readonly LifecycleStep[] = [
  { status: 'held', label: 'Held' },
  { status: 'awaiting_payment', label: 'Awaiting payment' },
  { status: 'converted', label: 'Converted' },
];

/** `/reservations/:id` — the authoritative reservation, rendered exactly as
 * the backend returns it. Actions (request-payment, cancel, confirm
 * booking) always refetch/replace state from the server response; nothing
 * here sets a status locally. Confirming delegates to `BookingStore` — this
 * page owns no booking business logic of its own. */
@Component({
  selector: 'app-reservation-detail-page',
  imports: [
    DatePipe,
    JsonPipe,
    MatButtonModule,
    MatTableModule,
    RouterLink,
    MatIconModule,
    ActionError,
    Alert,
    LifecycleSteps,
    MoneyPipe,
    PageHeader,
    Skeleton,
    StatusChip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reservation-detail-page.html',
  styleUrl: './reservation-detail-page.scss',
})
export class ReservationDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly store = inject(ReservationStore);
  protected readonly bookingStore = inject(BookingStore);
  private readonly toast = inject(ToastService);

  protected readonly lifecycle = RESERVATION_LIFECYCLE;
  protected readonly lineColumns = ['room_type_id', 'arrival_date', 'departure_date', 'quantity', 'total'];

  protected readonly actionsDisabled = computed(() => {
    const reservation = this.store.current();
    return !reservation || TERMINAL_STATUSES.has(reservation.status) || this.store.loading();
  });

  protected readonly confirmDisabled = computed(() => {
    const reservation = this.store.current();
    return !reservation || reservation.status !== 'awaiting_payment' || this.bookingStore.loading();
  });

  /** Reused across retries of the SAME cancel command; cleared once the
   * command resolves (success, or the user navigates to a fresh attempt). */
  private cancelKey: string | null = null;
  /** Same discipline for the confirm-booking command. */
  private confirmKey: string | null = null;

  protected policyFacts(reservation: Reservation): SnapshotFact[] {
    return scalarFacts(reservation.policy_snapshot);
  }

  protected policyNested(reservation: Reservation): boolean {
    return hasNestedValues(reservation.policy_snapshot);
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    void this.store.loadOne(id);
  }

  async requestPayment(): Promise<void> {
    const reservation = this.store.current();
    if (!reservation) {
      return;
    }
    if (await this.store.requestPayment(reservation.id)) {
      this.announceStatus();
    }
  }

  async cancel(): Promise<void> {
    const reservation = this.store.current();
    if (!reservation) {
      return;
    }
    this.cancelKey ??= generateIdempotencyKey();
    const succeeded = await this.store.cancel(reservation.id, this.cancelKey);
    if (succeeded) {
      this.cancelKey = null;
      this.announceStatus();
    }
  }

  async confirmBooking(): Promise<void> {
    const reservation = this.store.current();
    if (!reservation) {
      return;
    }
    this.confirmKey ??= generateIdempotencyKey();
    const booking = await this.bookingStore.confirm({
      reservation_id: reservation.id,
      idempotency_key: this.confirmKey,
    });
    if (booking) {
      this.confirmKey = null;
      await this.router.navigate(['/bookings', booking.id]);
    }
    // On failure (e.g. 409 — already confirmed elsewhere, or no longer
    // eligible), bookingStore.error() renders the backend's message and the
    // same confirmKey is reused if the user retries; we do NOT navigate and
    // never assume a booking now exists.
  }

  /** Quotes the status the server just returned (already in `current`). */
  private announceStatus(): void {
    const updated = this.store.current();
    if (updated) {
      this.toast.success(
        `${updated.reservation_ref} is now ${getStatusPresentation(updated.status).label.toLowerCase()}.`,
      );
    }
  }

  refresh(): void {
    const reservation = this.store.current();
    if (reservation) {
      void this.store.loadOne(reservation.id);
    }
  }
}
