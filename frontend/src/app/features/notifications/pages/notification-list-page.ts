import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';

import { NotificationStore } from '../store/notification.store';
import { NotificationStatusBadge } from '../components/notification-status-badge';
import { NotificationJobStatus } from '../models/notification-job.model';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import { Pagination } from '../../../shared/ui/pagination/pagination';
import { Alert } from '../../../shared/ui/alert/alert';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { getStatusPresentation } from '../../../shared/ui/status/status-presentation';

/** `channel` is a free-form backend string (seed data uses `email`);
 * anything else gets a generic icon. The channel text is always shown. */
const CHANNEL_ICONS: Record<string, string> = { email: 'mail' };

const JOB_STATUSES: NotificationJobStatus[] = [
  'pending', 'delivering', 'delivered', 'failed', 'dead_lettered',
];

/** `/notifications` — staff visibility into delivery/DLQ status. Filtering
 * is entirely server-side (`?status=`, apps/notifications/api) — no
 * client-side business filtering over an unbounded history, and no
 * fabricated retry/requeue action (A0 exposes none). */
@Component({
  selector: 'app-notification-list-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DatePipe,
    MatButtonModule,
    MatFormFieldModule,
    MatTableModule,
    NotificationStatusBadge,
    EmptyState,
    Pagination,
    MatIconModule,
    Alert,
    PageHeader,
    Skeleton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notification-list-page.html',
  styleUrl: './notification-list-page.scss',
})
export class NotificationListPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  protected readonly store = inject(NotificationStore);
  protected readonly jobStatuses = JOB_STATUSES;
  protected readonly columns = ['expand', 'id', 'notification_type', 'channel', 'status', 'retry_count', 'created_at', 'actions'];

  protected readonly filterForm = this.fb.nonNullable.group({
    status: [null as NotificationJobStatus | null],
  });

  protected readonly filterValue = toSignal(this.filterForm.valueChanges, {
    initialValue: this.filterForm.getRawValue(),
  });

  protected readonly hasActiveFilters = computed(() => !!this.filterValue().status);

  ngOnInit(): void {
    void this.store.loadList();
  }

  applyFilters(): void {
    const v = this.filterForm.getRawValue();
    void this.store.loadList({ status: v.status ?? undefined });
  }

  /** Which rows have their error detail expanded — view state only. */
  private readonly expanded = signal<ReadonlySet<number>>(new Set());

  protected isExpanded(jobId: number): boolean {
    return this.expanded().has(jobId);
  }

  protected toggle(jobId: number): void {
    this.expanded.update((current) => {
      const next = new Set(current);
      if (next.has(jobId)) {
        next.delete(jobId);
      } else {
        next.add(jobId);
      }
      return next;
    });
  }

  /** A status pill applies immediately — it sets the same server-side
   * `status` filter the form submits, then reloads from the backend. */
  filterByStatus(status: NotificationJobStatus | null): void {
    this.filterForm.controls.status.setValue(status);
    this.applyFilters();
  }

  protected labelOf(status: NotificationJobStatus): string {
    return getStatusPresentation(status).label;
  }

  protected iconOf(status: NotificationJobStatus): string {
    return getStatusPresentation(status).icon;
  }

  protected channelIcon(channel: string): string {
    return CHANNEL_ICONS[channel] ?? 'outgoing_mail';
  }

  clearFilters(): void {
    this.filterForm.reset({ status: null });
    void this.store.loadList({});
  }
}
