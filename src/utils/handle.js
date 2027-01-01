// ==================== utils/handle.js ====================
/**
 * Normalize a store handle so it's consistent everywhere:
 *  - Footer input, signup form, Dashboard store creation, Storefront lookup
 *  - Accepts "ada_shop", "@ada_shop", " Ada Shop " → all become "ada-shop"
 *  - Keeps it lowercase, 3-30 chars, letters/numbers/hyphens only
 */
export function normalizeHandle(input = "") {
  return String(input)
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30);
}

/** Returns a human-readable error, or "" if the handle is valid. */
export function handleError(handle) {
  const h = normalizeHandle(handle);
  if (!h) return "Enter a store handle.";
  if (h.length < 3) return "Handle must be at least 3 characters.";
  if (h.length > 30) return "Handle must be 30 characters or fewer.";
  return "";
}
