/** The single status → presentation mapping for every status value the
 * backend emits (reservations, bookings + booking lines, rooms, housekeeping
 * tasks, notification jobs, guests, properties/room types).
 *
 * Presentation only: the status itself is always the backend's own value,
 * passed through untouched. This map adds a tone (colour), an icon and a
 * human-readable label for that exact value — it never derives, predicts or
 * substitutes a different status. Any value not listed falls back to a
 * neutral tone with its raw value humanized, never an error. */

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export interface StatusPresentation {
  readonly label: string;
  readonly tone: StatusTone;
  readonly icon: string;
}

const STATUS_PRESENTATION: Readonly<Record<string, StatusPresentation>> = {
  // ---- Reservation lifecycle (apps/reservations/models.py) ----
  draft: { label: 'Draft', tone: 'neutral', icon: 'edit_note' },
  held: { label: 'Held', tone: 'info', icon: 'lock_clock' },
  awaiting_payment: { label: 'Awaiting payment', tone: 'warning', icon: 'hourglass_top' },
  converted: { label: 'Converted', tone: 'success', icon: 'check_circle' },
  expired: { label: 'Expired', tone: 'neutral', icon: 'timer_off' },
  cancelled: { label: 'Cancelled', tone: 'danger', icon: 'cancel' },

  // ---- Booking + booking line (BookingStatus, apps/bookings/models.py) ----
  inquiry: { label: 'Inquiry', tone: 'neutral', icon: 'help' },
  quote: { label: 'Quote', tone: 'neutral', icon: 'request_quote' },
  pending_payment: { label: 'Pending payment', tone: 'warning', icon: 'hourglass_top' },
  confirmed: { label: 'Confirmed', tone: 'success', icon: 'check_circle' },
  checked_in: { label: 'Checked in', tone: 'info', icon: 'login' },
  in_house: { label: 'In house', tone: 'info', icon: 'hotel' },
  checked_out: { label: 'Checked out', tone: 'neutral', icon: 'logout' },
  completed: { label: 'Completed', tone: 'success', icon: 'task_alt' },
  no_show: { label: 'No show', tone: 'danger', icon: 'person_off' },
  early_departure: { label: 'Early departure', tone: 'warning', icon: 'schedule' },

  // ---- Room operational state (apps/rooms/models.py) ----
  vacant_clean: { label: 'Vacant clean', tone: 'success', icon: 'check_circle' },
  vacant_dirty: { label: 'Vacant dirty', tone: 'warning', icon: 'mop' },
  occupied_clean: { label: 'Occupied clean', tone: 'info', icon: 'person' },
  occupied_dirty: { label: 'Occupied dirty', tone: 'warning', icon: 'person_alert' },
  cleaning: { label: 'Cleaning', tone: 'info', icon: 'cleaning_services' },
  inspected: { label: 'Inspected', tone: 'success', icon: 'verified' },
  out_of_service: { label: 'Out of service', tone: 'danger', icon: 'build' },
  out_of_order: { label: 'Out of order', tone: 'danger', icon: 'block' },

  // ---- Housekeeping task (apps/housekeeping/models.py) ----
  planned: { label: 'Planned', tone: 'neutral', icon: 'event_note' },
  assigned: { label: 'Assigned', tone: 'neutral', icon: 'assignment_ind' },
  in_progress: { label: 'In progress', tone: 'info', icon: 'cleaning_services' },
  quality_check: { label: 'Quality check', tone: 'warning', icon: 'fact_check' },
  verified: { label: 'Verified', tone: 'success', icon: 'verified' },
  defect: { label: 'Defect', tone: 'danger', icon: 'report' },

  // ---- Notification job (apps/notifications/models.py) ----
  pending: { label: 'Pending', tone: 'neutral', icon: 'schedule' },
  delivering: { label: 'Delivering', tone: 'info', icon: 'send' },
  delivered: { label: 'Delivered', tone: 'success', icon: 'mark_email_read' },
  failed: { label: 'Failed', tone: 'warning', icon: 'sync_problem' },
  dead_lettered: { label: 'Dead-lettered', tone: 'danger', icon: 'report' },

  // ---- Guest / property / room type ----
  active: { label: 'Active', tone: 'success', icon: 'check_circle' },
  merged: { label: 'Merged', tone: 'neutral', icon: 'merge' },
  closed: { label: 'Closed', tone: 'neutral', icon: 'block' },
  deactivated: { label: 'Deactivated', tone: 'neutral', icon: 'block' },
  retired: { label: 'Retired', tone: 'neutral', icon: 'archive' },
};

/** `some_value` → `Some value`. Used only for values the map doesn't know. */
export function humanizeStatus(value: string): string {
  const spaced = value.replace(/_/g, ' ').trim();
  return spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : '—';
}

export function getStatusPresentation(status: string | null | undefined): StatusPresentation {
  const value = status ?? '';
  return (
    STATUS_PRESENTATION[value] ?? {
      label: humanizeStatus(value),
      tone: 'neutral',
      icon: 'radio_button_unchecked',
    }
  );
}
