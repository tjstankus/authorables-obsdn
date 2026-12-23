/** The outcome of an operation that can fail in an expected way. */
export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

/**
 * Both values when both succeeded. Otherwise the errors of whichever failed,
 * merged, so that everything wrong is reported at once. The errors are
 * objects keyed by what they are about.
 */
export function both<A, B, E extends object, F extends object>(
  first: Result<A, E>,
  second: Result<B, F>,
): Result<readonly [A, B], Partial<E & F>> {
  if (first.ok && second.ok) return ok([first.value, second.value]);

  // Spreading either error gives a part of both; the compiler can't follow that.
  const merged = { ...(first.ok ? {} : first.error), ...(second.ok ? {} : second.error) };
  return err(merged as Partial<E & F>);
}
