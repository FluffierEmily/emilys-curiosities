const dateFormat = new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short' });

/** "2026-12-04" → "Dec 2026". */
export function formatDate(iso: string) {
  return dateFormat.format(new Date(`${iso}T00:00:00`));
}
