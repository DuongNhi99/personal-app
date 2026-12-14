import { getFormatter } from "next-intl/server";

/** Locale-aware date in a <time> element, formatted on the server. */
export async function FormattedDate({ value, style = "medium" }: { value: string; style?: "medium" | "long" | "short" }) {
  const format = await getFormatter();
  return <time dateTime={value}>{format.dateTime(new Date(value), { dateStyle: style })}</time>;
}
