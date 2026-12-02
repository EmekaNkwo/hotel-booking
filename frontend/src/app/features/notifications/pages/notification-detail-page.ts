import { DatePipe, JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { NotificationStore } from '../store/notification.store';
import { NotificationStatusBadge } from '../components/notification-status-badge';
import { NotificationJob } from '../models/notification-job.model';
import { Alert } from '../../../shared/ui/alert/alert';
import { IconWell } from '../../../shared/ui/icon-well/icon-well';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { SnapshotFact, hasNestedValues, scalarFacts } from '../../../shared/utils/snapshot-facts';

/** `/notifications/:id` — the authoritative notification job, rendered
 * exactly as returned. Read-only: no `DeliveryAttempt` data is shown
 * because no endpoint exposes it, and no retry/requeue action exists
 * because A0 exposes none — delivery stays Celery/projector-driven. */
@Component({
  selector: 'app-notification-detail-page',
  imports: [
    DatePipe,
    JsonPipe,
    RouterLink,
    Alert,
    IconWell,
    NotificationStatusBadge,
    PageHeader,
    Skeleton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notification-detail-page.html',
  styleUrl: './notification-detail-page.scss',
})
export class NotificationDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  protected readonly store = inject(NotificationStore);

  protected contextFacts(job: NotificationJob): SnapshotFact[] {
    return scalarFacts(job.context);
  }

  protected contextNested(job: NotificationJob): boolean {
    return hasNestedValues(job.context);
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    void this.store.loadOne(id);
  }
}
