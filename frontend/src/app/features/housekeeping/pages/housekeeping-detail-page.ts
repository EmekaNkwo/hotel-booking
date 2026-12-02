import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { HousekeepingStore } from '../store/housekeeping.store';
import { HousekeepingStatusBadge } from '../components/housekeeping-status-badge';
import { InspectionResult } from '../models/housekeeping-task.model';
import { generateIdempotencyKey } from '../../../shared/utils/idempotency-key';
import { ActionError } from '../../../shared/ui/alert/action-error';
import { Alert } from '../../../shared/ui/alert/alert';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { getStatusPresentation } from '../../../shared/ui/status/status-presentation';
import { ToastService } from '../../../shared/ui/toast/toast.service';

/** `/housekeeping/:id` — the authoritative task, rendered exactly as
 * returned. Buttons are shown based on the currently-known `status` purely
 * as a UX convenience; the backend remains authoritative if a transition
 * is attempted anyway (a 409 renders the backend's own message, never a
 * locally-guessed one). No assignment control — A0 exposes no HTTP
 * endpoint for `HousekeepingService.assign()`. No OOS routing on a failed
 * inspection — M12 explicitly does not have one. */
@Component({
  selector: 'app-housekeeping-detail-page',
  imports: [
    MatButtonModule,
    HousekeepingStatusBadge,
    DatePipe,
    MatIconModule,
    MatProgressSpinnerModule,
    ActionError,
    Alert,
    PageHeader,
    Skeleton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './housekeeping-detail-page.html',
  styleUrl: './housekeeping-detail-page.scss',
})
export class HousekeepingDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  protected readonly store = inject(HousekeepingStore);
  private readonly toast = inject(ToastService);

  private readonly startKeys = new Map<number, string>();
  private readonly completeKeys = new Map<number, string>();
  private readonly inspectKeys = new Map<number, string>();

  protected readonly actionLoading = computed(() => {
    const task = this.store.current();
    return task ? this.store.isActionLoading(task.id) : false;
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    void this.store.loadOne(id);
  }

  async startCleaning(): Promise<void> {
    const task = this.store.current();
    if (!task) {
      return;
    }
    const key = this.consumeKey(this.startKeys, task.id);
    const ok = await this.store.startCleaning(task.id, key);
    if (ok) {
      this.startKeys.delete(task.id);
      this.announceStatus();
    }
  }

  async completeCleaning(): Promise<void> {
    const task = this.store.current();
    if (!task) {
      return;
    }
    const key = this.consumeKey(this.completeKeys, task.id);
    const ok = await this.store.completeCleaning(task.id, key);
    if (ok) {
      this.completeKeys.delete(task.id);
      this.announceStatus();
    }
  }

  async inspect(result: InspectionResult): Promise<void> {
    const task = this.store.current();
    if (!task) {
      return;
    }
    if (result === 'fail' && !confirm('Record this room as failing inspection?')) {
      return;
    }
    const key = this.consumeKey(this.inspectKeys, task.id);
    const ok = await this.store.inspect(task.id, { result, idempotency_key: key });
    if (ok) {
      this.inspectKeys.delete(task.id);
      this.announceStatus();
    }
  }

  /** Quotes the status the server just returned (already in `current`). */
  private announceStatus(): void {
    const updated = this.store.current();
    if (updated) {
      this.toast.success(
        `Task ${updated.id} is now ${getStatusPresentation(updated.status).label.toLowerCase()}.`,
      );
    }
  }

  refresh(): void {
    const task = this.store.current();
    if (task) {
      void this.store.loadOne(task.id);
    }
  }

  private consumeKey(map: Map<number, string>, taskId: number): string {
    let key = map.get(taskId);
    if (!key) {
      key = generateIdempotencyKey();
      map.set(taskId, key);
    }
    return key;
  }
}
