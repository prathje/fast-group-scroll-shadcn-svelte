import type { FastGroupScrollGroup, GroupOptions, GroupLabelOptions } from './types.js';

export const DEFAULT_OTHER_LABEL = '#';

/**
 * Derives a group label from a value: its first letter, uppercased for the
 * locale. Anything without a usable leading letter falls into `otherLabel`.
 */
export function groupLabel(value: string, options: GroupLabelOptions = {}): string {
  const {
    locale,
    foldDiacritics = true,
    groupDigits = true,
    otherLabel = DEFAULT_OTHER_LABEL
  } = options;

  const first = Array.from(value.trim())[0];
  if (!first) return otherLabel;

  const upper = first.toLocaleUpperCase(locale);
  const folded = foldDiacritics ? upper.normalize('NFD').replace(/\p{M}/gu, '') : upper;
  // Uppercasing can expand a single code point (ß → SS), and folding can empty it.
  const head = Array.from(folded)[0] ?? upper;

  if (/\p{L}/u.test(head)) return head;
  if (!groupDigits && /\p{N}/u.test(head)) return head;
  return otherLabel;
}

export function groupItems<T>(
  items: T[],
  getLabel: (item: T) => string,
  options: GroupOptions<T> = {}
): FastGroupScrollGroup<T>[] {
  const {
    locale,
    getGroup,
    groupMap,
    groupOrder,
    otherLabel = DEFAULT_OTHER_LABEL,
    foldDiacritics,
    groupDigits
  } = options;

  // Items sort case- and accent-insensitively; group labels sort exactly, so
  // that distinct labels never compare equal and fall back to insertion order.
  const itemSorter = new Intl.Collator(locale, { sensitivity: 'base', numeric: true });
  const labelSorter = new Intl.Collator(locale, { sensitivity: 'variant' });

  const remap =
    typeof groupMap === 'function'
      ? groupMap
      : groupMap
        ? (label: string) => groupMap[label] ?? label
        : undefined;

  const groups = new Map<string, T[]>();

  for (const entry of [...items].sort((a, b) => itemSorter.compare(getLabel(a), getLabel(b)))) {
    const text = getLabel(entry);
    const base = getGroup
      ? getGroup(entry, text)
      : groupLabel(text, { locale, foldDiacritics, groupDigits, otherLabel });
    const label = remap ? remap(base) : base;

    const bucket = groups.get(label);
    if (bucket) bucket.push(entry);
    else groups.set(label, [entry]);
  }

  const rank = (label: string) => {
    const explicit = groupOrder?.indexOf(label) ?? -1;
    if (explicit >= 0) return explicit;
    return label === otherLabel ? Number.MAX_SAFE_INTEGER : (groupOrder?.length ?? 0);
  };

  return [...groups]
    .sort(([a], [b]) => rank(a) - rank(b) || labelSorter.compare(a, b))
    .map(([label, groupedItems]) => ({ label, items: groupedItems }));
}
