/**
 * Validates and sanitizes external URLs and local asset paths persisted by admin endpoints.
 */

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function sanitizeHttpUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return isSafeHttpUrl(trimmed) ? trimmed : "";
}

export function sanitizeSocialContact(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.includes("://") || trimmed.includes(":")) {
    return isSafeHttpUrl(trimmed) ? trimmed : "";
  }
  return trimmed;
}

export function sanitizeImageUrl(raw: unknown, fallback: string): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  return isSafeHttpUrl(trimmed) ? trimmed : fallback;
}
