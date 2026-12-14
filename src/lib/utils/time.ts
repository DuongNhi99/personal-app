/**
 * The current time, for server components that render once per request
 * (e.g. deciding whether a post is scheduled). Client components that need
 * "now" should take it as a prop or from state so renders stay pure.
 */
export function requestTime(): number {
  return Date.now();
}
