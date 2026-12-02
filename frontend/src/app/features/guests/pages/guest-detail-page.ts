import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { GuestStore } from '../store/guest.store';
import { guestInitials } from '../models/guest-initials';
import { Alert } from '../../../shared/ui/alert/alert';
import { IconWell } from '../../../shared/ui/icon-well/icon-well';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { StatusChip } from '../../../shared/ui/status/status-chip';

/** `/guests/:id` — the authoritative GuestProfile, rendered exactly as
 * `GuestProfileSerializer` returns it. No preferences/consent/booking
 * context is shown because no API endpoint exposes any of that today (A0's
 * guest surface is identity fields only) — inventing those would violate
 * "only display information actually provided by the API". No edit form:
 * `GuestService` has no update operation, only `resolve()` (find-or-create,
 * never mutates an existing profile) — confirmed by reading
 * apps/guests/services.py and apps/guests/api/views.py. */
@Component({
  selector: 'app-guest-detail-page',
  imports: [DatePipe, Alert, IconWell, PageHeader, Skeleton, StatusChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './guest-detail-page.html',
  styleUrl: './guest-detail-page.scss',
})
export class GuestDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  protected readonly store = inject(GuestStore);
  protected readonly initialsOf = guestInitials;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    void this.store.loadOne(id);
  }
}
