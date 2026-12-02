import { getStatusPresentation, humanizeStatus } from './status-presentation';

/** Every status value the backend's enums can emit (see the model files
 * referenced in status-presentation.ts). */
const BACKEND_STATUSES = [
  // reservations
  'draft', 'held', 'awaiting_payment', 'converted', 'expired', 'cancelled',
  // bookings + lines
  'inquiry', 'quote', 'pending_payment', 'confirmed', 'checked_in', 'in_house',
  'checked_out', 'completed', 'no_show', 'early_departure',
  // rooms
  'vacant_clean', 'vacant_dirty', 'occupied_clean', 'occupied_dirty',
  'out_of_service', 'out_of_order', 'cleaning', 'inspected',
  // housekeeping
  'planned', 'assigned', 'in_progress', 'quality_check', 'verified', 'defect',
  // notifications
  'pending', 'delivering', 'delivered', 'failed', 'dead_lettered',
  // guests
  'active', 'merged', 'closed',
];

describe('status presentation mapping', () => {
  it.each(BACKEND_STATUSES)('has an explicit label, tone and icon for %s', (status) => {
    const p = getStatusPresentation(status);
    expect(p.label).toBeTruthy();
    expect(p.icon).toBeTruthy();
    expect(['success', 'warning', 'danger', 'info', 'neutral']).toContain(p.tone);
    // An explicit entry never falls back to the generic "unknown" icon.
    expect(p.icon).not.toBe('radio_button_unchecked');
  });

  it('labels are human-readable forms of the backend value', () => {
    expect(getStatusPresentation('awaiting_payment').label).toBe('Awaiting payment');
    expect(getStatusPresentation('dead_lettered').label).toBe('Dead-lettered');
  });

  it('falls back to a neutral style (never an error) for an unknown status', () => {
    const p = getStatusPresentation('some_future_state');
    expect(p.tone).toBe('neutral');
    expect(p.label).toBe('Some future state');
  });

  it('handles empty/null input without throwing', () => {
    expect(getStatusPresentation(null).label).toBe('—');
    expect(getStatusPresentation(undefined).tone).toBe('neutral');
  });

  it('humanizeStatus() replaces underscores and capitalizes', () => {
    expect(humanizeStatus('in_house')).toBe('In house');
  });
});
