export const normalizeReference = (value = '') =>
  String(value).trim().toUpperCase().replace(/\s+/g, '');
