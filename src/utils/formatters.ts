/** "New York" → "new-york", como va en la URL del detalle. */
export const toSlug = (value: string): string =>
  value.trim().toLowerCase().replace(/\s+/g, "-");
