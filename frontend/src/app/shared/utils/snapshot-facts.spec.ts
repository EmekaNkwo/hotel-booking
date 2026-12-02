import { hasNestedValues, scalarFacts } from './snapshot-facts';

describe('snapshot facts', () => {
  it('lists top-level scalar entries with humanized keys and verbatim values', () => {
    expect(scalarFacts({ cancellation_window_hours: 24, refundable: false, note: null })).toEqual([
      { key: 'Cancellation window hours', value: '24' },
      { key: 'Refundable', value: 'false' },
      { key: 'Note', value: '—' },
    ]);
  });

  it('skips nested values and reports them via hasNestedValues()', () => {
    const snapshot = { name: 'flex', rules: [{ days: 1 }] };
    expect(scalarFacts(snapshot)).toEqual([{ key: 'Name', value: 'flex' }]);
    expect(hasNestedValues(snapshot)).toBe(true);
    expect(hasNestedValues({ a: 1 })).toBe(false);
  });

  it('tolerates null/undefined snapshots', () => {
    expect(scalarFacts(null)).toEqual([]);
    expect(hasNestedValues(undefined)).toBe(false);
  });
});
