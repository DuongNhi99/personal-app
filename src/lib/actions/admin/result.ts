/** Shared result shape for admin Server Actions (kept out of "use server" files). */
export type ActionError = "unauthorized" | "invalid" | "server" | "needsPublishedTranslation" | "inUse" | "notConfigured";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: ActionError; fieldErrors?: Record<string, string> };

export function failure(error: ActionError, fieldErrors?: Record<string, string>): { ok: false; error: ActionError; fieldErrors?: Record<string, string> } {
  return { ok: false, error, fieldErrors };
}
