/** Inclusive first and last calendar dates of a selected week. */
export interface OuiCalendarDateRange<D> {
  start: D;
  end: D;
}

/** Single-day selection or a week range, using the configured date adapter. */
export type OuiCalendarSelection<D> = D | OuiCalendarDateRange<D>;

export function isOuiCalendarDateRange<D>(
  selection: OuiCalendarSelection<D> | null | undefined
): selection is OuiCalendarDateRange<D> {
  return (
    !!selection &&
    typeof selection === 'object' &&
    'start' in selection &&
    'end' in selection
  );
}
