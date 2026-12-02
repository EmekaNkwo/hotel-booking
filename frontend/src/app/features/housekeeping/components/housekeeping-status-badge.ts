import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { HousekeepingTaskStatus } from '../models/housekeeping-task.model';
import { StatusChip } from '../../../shared/ui/status/status-chip';

/** Typed entry point for the six M12 task states. Presentation (tone, icon, label)
 * comes from the single shared mapping in `shared/ui/status/` — this
 * wrapper only narrows the input type to this feature's backend enum. */
@Component({
  selector: 'app-housekeeping-status-badge',
  imports: [StatusChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-status-chip [status]="status()" [size]="size()" />`,
})
export class HousekeepingStatusBadge {
  readonly status = input.required<HousekeepingTaskStatus>();
  readonly size = input<'md' | 'lg'>('md');
}
