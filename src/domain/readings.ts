/** The properties that list the days a reading started and finished. */
export const READING_FIELDS = ['started_on', 'finished_on'] as const;

export type ReadingField = (typeof READING_FIELDS)[number];

/** The days a property holds: a list of them, one alone, or none. */
function daysOf(current: unknown): string[] {
  const values: unknown[] = Array.isArray(current) ? current : [current];
  return values.filter((value): value is string => typeof value === 'string' && value !== '');
}

/**
 * The days a reading property holds once `day` ("YYYY-MM-DD") is among them.
 * A day already there is not added again, so marking twice changes nothing.
 */
export function withDay(current: unknown, day: string): string[] {
  const days = daysOf(current);
  return days.includes(day) ? days : [...days, day];
}

/** The day `date` falls on where the person is, as "YYYY-MM-DD". */
export function localDay(date: Date): string {
  const pad = (part: number): string => String(part).padStart(2, '0');
  return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
