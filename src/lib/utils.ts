/** Shape returned by every Server Action that feeds a form. */
export type ActionResult =
  | { success: true; message?: string }
  | {
      success: false;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
      /** Submitted values, used to repopulate the form after a failed submit. */
      values?: Record<string, string>;
    };

export type ActionState = ActionResult | null;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

export function formatDate(date: Date | null | undefined): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function makeExcerpt(
  excerpt: string | null | undefined,
  content: string,
  max = 160,
): string {
  const source = (excerpt?.trim() || content).replace(/\s+/g, " ").trim();
  if (source.length <= max) return source;
  return `${source.slice(0, max).trimEnd()}…`;
}

/** Only allow same-site relative redirects after login. */
export function safeRedirectPath(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}
