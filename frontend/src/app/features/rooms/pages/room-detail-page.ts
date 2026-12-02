import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute } from '@angular/router';

import { RoomStore } from '../store/room.store';
import { RoomStatusBadge } from '../components/room-status-badge';
import { Room } from '../models/room.model';
import { Alert } from '../../../shared/ui/alert/alert';
import { IconWell } from '../../../shared/ui/icon-well/icon-well';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { SnapshotFact, hasNestedValues, scalarFacts } from '../../../shared/utils/snapshot-facts';

/** `/rooms/:id` — the authoritative room, rendered exactly as
 * `RoomSerializer` returns it. No state-transition controls: M3's
 * `RoomStateMachine` owns those transitions (via reservation/allocation/
 * housekeeping flows) and A4 must not bypass it. */
@Component({
  selector: 'app-room-detail-page',
  imports: [JsonPipe, MatIconModule, Alert, IconWell, PageHeader, RoomStatusBadge, Skeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './room-detail-page.html',
  styleUrl: './room-detail-page.scss',
})
export class RoomDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  protected readonly store = inject(RoomStore);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    void this.store.loadOne(id);
  }

  protected attributeFacts(room: Room): SnapshotFact[] {
    return scalarFacts(room.room_type.attributes);
  }

  protected attributesNested(room: Room): boolean {
    return hasNestedValues(room.room_type.attributes);
  }

  protected hasAttributes(attributes: Record<string, unknown>): boolean {
    return Object.keys(attributes).length > 0;
  }
}
