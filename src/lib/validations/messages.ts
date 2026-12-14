/**
 * Zod error messages are translation keys from the `validation` namespace,
 * optionally followed by "|param" (e.g. "tooShort|10"). The same schemas run
 * in the browser and in Server Actions, and both show localized text.
 */
export const v = {
  required: "required",
  email: "email",
  url: "url",
  slug: "slug",
  tooShort: (min: number) => `tooShort|${min}`,
  tooLong: (max: number) => `tooLong|${max}`,
} as const;

export function parseValidationMessage(message: string | undefined): { key: string; param?: number } | null {
  if (!message) return null;
  const [key, param] = message.split("|");
  return { key: key!, param: param ? Number(param) : undefined };
}
