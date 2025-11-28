export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 5,
  MIN_PAGE_SIZE: 1,
  MAX_PAGE_SIZE: 100,
} as const;

export const GEMINI_MODELS = ["gemini-2.5-flash"] as const;

export const CREDENTIAL_TYPES = ["GEMINI"] as const;

export const CREDENTIAL_TYPE_OPTIONS = CREDENTIAL_TYPES.map((type) => ({
  value: type,
  label: type.charAt(0).toUpperCase() + type.slice(1).toLowerCase(),
})) as const;
