import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { NotificationJobStatus } from '../models/notification-job.model';
import { StatusChip } from '../../../shared/ui/status/status-chip';

/** Typed entry point for the five M13 job states. Presentation (tone, icon, label)
 * comes from the single shared mapping in `shared/ui/status/` — this
 * wrapper only narrows the input type to this feature's backend enum. */
@Component({
  selector: 'app-notification-status-badge',
  imports: [StatusChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-status-chip [status]="status()" [size]="size()" />`,
})
export class NotificationStatusBadge {
  readonly status = input.required<NotificationJobStatus>();
  readonly size = input<'md' | 'lg'>('md');
}
