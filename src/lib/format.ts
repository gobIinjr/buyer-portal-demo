const NBSP = '\u00a0';

/**
 * Formats integer kopecks as rubles with Russian spacing and decimal comma.
 * Example: 13178600 -> "131 786,00 ₽"
 */
export function formatRub(
  kopecks: number,
  options: { showKopecks?: boolean } = {},
): string {
  const showKopecks = options.showKopecks ?? true;
  const rubles = kopecks / 100;
  const hasFraction = kopecks % 100 !== 0;

  const formatted = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: showKopecks || hasFraction ? 2 : 0,
    maximumFractionDigits: showKopecks || hasFraction ? 2 : 0,
  }).format(rubles);

  return `${formatted}${NBSP}₽`;
}

/** Formats integer numbers with Russian thousands separators. */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(value);
}

/** Russian plural helper: pluralize(1, 'позиция', 'позиции', 'позиций'). */
export function pluralize(count: number, one: string, few: string, many: string): string {
  const abs = Math.abs(count) % 100;
  const last = abs % 10;
  if (abs >= 11 && abs <= 19) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

export function formatPositionsCount(count: number): string {
  return `${count}${NBSP}${pluralize(count, 'позиция', 'позиции', 'позиций')}`;
}

/** Genitive form for phrases like "Без учёта 1 позиции" / "Без учёта 2 позиций". */
export function formatPositionsGenitive(count: number): string {
  return `${count}${NBSP}${pluralize(count, 'позиции', 'позиций', 'позиций')}`;
}

/** Formats range hyphens like "2-3 рабочих дня" with typographic en-dash. */
export function formatEtaText(eta: string): string {
  return eta.replace(/(\d)-(\d)/g, '$1–$2');
}

/** Splits "2-3 рабочих дня после оплаты" into primary lead time and condition. */
export function splitEta(eta: string): { window: string; condition: string } {
  const normalized = formatEtaText(eta);
  const marker = ' после оплаты';
  if (normalized.endsWith(marker)) {
    return {
      window: normalized.slice(0, -marker.length),
      condition: 'после оплаты',
    };
  }
  return { window: normalized, condition: '' };
}

/** Resolves a public asset URL respecting Vite BASE_URL (subpath hosting safe). */
export function resolveAssetUrl(path: string): string {
  const cleanPath = path.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${cleanPath}`;
}
