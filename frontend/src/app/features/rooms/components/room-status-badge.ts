import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { RoomOperationalState } from '../models/room.model';
import { StatusChip } from '../../../shared/ui/status/status-chip';

/** Typed entry point for the eight M3 operational states. Presentation (tone, icon, label)
 * comes from the single shared mapping in `shared/ui/status/` — this
 * wrapper only narrows the input type to this feature's backend enum. */
@Component({
  selector: 'app-room-status-badge',
  imports: [StatusChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-status-chip [status]="state()" [size]="size()" />`,
})
export class RoomStatusBadge {
  readonly state = input.required<RoomOperationalState>();
  readonly size = input<'md' | 'lg'>('md');
}
