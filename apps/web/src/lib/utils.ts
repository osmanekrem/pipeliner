import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Check if a key is an internal property (starts with __)
 */
export function isInternalKey(key: string): boolean {
  return key.startsWith("__");
}

/**
 * Filter out internal keys (starting with __) from object entries
 * Non-recursive - only filters top-level keys
 */
export function filterInternalKeys<T extends Record<string, unknown>>(
  obj: T
): Array<[string, unknown]> {
  return Object.entries(obj).filter(([key]) => !isInternalKey(key));
}

/**
 * Get object keys excluding internal keys (starting with __)
 * More efficient when you only need keys, not entries
 */
export function getPublicKeys(obj: Record<string, unknown>): string[] {
  return Object.keys(obj).filter((key) => !isInternalKey(key));
}

/**
 * JSON.stringify replacer function to filter out internal properties
 * More performant than deep cloning - filters during stringification
 */
export function jsonStringifyReplacer(
  _key: string,
  value: unknown
): unknown | undefined {
  // Filter out internal keys at any level
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    const filtered: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (!isInternalKey(k)) {
        filtered[k] = v;
      }
    }
    return filtered;
  }
  return value;
}

/**
 * Recursively filter out properties that start with __
 * Useful when you need the filtered object (not just stringified)
 * For JSON.stringify, prefer jsonStringifyReplacer for better performance
 */
export function filterInternalProperties(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(filterInternalProperties);
  }

  if (typeof value === "object") {
    const filtered: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (!isInternalKey(key)) {
        filtered[key] = filterInternalProperties(val);
      }
    }
    return filtered;
  }

  return value;
}
