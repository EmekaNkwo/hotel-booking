export interface SnapshotFact {
  readonly key: string;
  readonly value: string;
}

function isScalar(value: unknown): value is string | number | boolean | null {
  return value === null || ['string', 'number', 'boolean'].includes(typeof value);
}

/** The top-level scalar entries of a backend JSON snapshot (policy, job
 * context, room-type attributes) as display rows — keys humanized, values
 * stringified verbatim. Nested objects/arrays are left to the raw JSON
 * view (see `hasNestedValues`); nothing is reinterpreted. */
export function scalarFacts(snapshot: Record<string, unknown> | null | undefined): SnapshotFact[] {
  return Object.entries(snapshot ?? {})
    .filter(([, value]) => isScalar(value))
    .map(([key, value]) => ({
      key: key.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()),
      value: value === null ? '—' : String(value),
    }));
}

/** True when the snapshot has any non-scalar value worth showing as raw JSON. */
export function hasNestedValues(snapshot: Record<string, unknown> | null | undefined): boolean {
  return Object.values(snapshot ?? {}).some((value) => !isScalar(value));
}
