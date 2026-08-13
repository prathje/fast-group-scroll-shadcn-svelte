import type { Snippet } from 'svelte';

export type FastGroupScrollSection<T> = {
  label: string;
  items: T[];
};

export type FastGroupScrollItemKey = string | number;

export type FastGroupScrollSelectionMode = 'none' | 'single' | 'multiple';

export type FastGroupScrollItemContext = {
  selected: boolean;
  disabled: boolean;
  index: number;
};

export type FastGroupScrollHeadingContext<T> = {
  label: string;
  items: T[];
  index: number;
};

export type FastGroupScrollLetterContext = {
  label: string;
  active: boolean;
  index: number;
  /** False when the rail is too short to print every label — render a marker instead. */
  labelled: boolean;
  /** True when the section has nothing selectable, e.g. filtered away or all disabled. */
  disabled: boolean;
};

export type SectionLabelOptions = {
  locale?: string | string[];
  /** Fold combining marks, so `ábel` buckets under `A`. Default `true`. */
  foldDiacritics?: boolean;
  /** Send digit-leading values to `otherLabel` instead of a per-digit section. Default `true`. */
  groupDigits?: boolean;
  /** Catch-all section for values with no usable leading letter. Default `#`. */
  otherLabel?: string;
};

export type GroupOptions<T> = SectionLabelOptions & {
  /** Map an item straight to a section label, bypassing the default first-letter rule. */
  getSection?: (item: T, label: string) => string;
  /** Remap computed labels, e.g. `{ 'Ø': 'O' }`. Applied after `getSection`. */
  sectionMap?: Record<string, string> | ((label: string) => string);
  /** These sections lead, in this order; the rest follow in locale order. */
  sectionOrder?: string[];
};

export type FastGroupScrollProps<T> = {
  items: T[];
  getKey: (item: T) => FastGroupScrollItemKey;
  getLabel: (item: T) => string;
  item: Snippet<[T, FastGroupScrollItemContext]>;
  /**
   * Hides items that fail the predicate. They still count towards the alphabet, so a
   * section emptied by a search stays in the rail and greys out instead of vanishing.
   */
  filter?: (item: T) => boolean;
  /** Marks an item as visible but not selectable. */
  disabled?: (item: T) => boolean;
  /** `none` renders a plain list; `single` and `multiple` turn it into a listbox. */
  selectionMode?: FastGroupScrollSelectionMode;
  /** Selected keys, bindable. Always an array, including in `single` mode. */
  selected?: FastGroupScrollItemKey[];
  onSelectionChange?: (keys: FastGroupScrollItemKey[], items: T[]) => void;
  /**
   * Fires when a row is activated by click, Enter or Space. On its own it makes rows
   * interactive without any selection; alongside `selectionMode` it fires after the toggle.
   * Never fires for a disabled row.
   */
  onItemClick?: (item: T, event: MouseEvent | KeyboardEvent) => void;
  /** Renders a section heading's contents. Phrasing content only — it stays inside the `h2`. */
  heading?: Snippet<[FastGroupScrollHeadingContext<T>]>;
  /** Renders an index letter. Replaces the default marker, so style the active state yourself. */
  letter?: Snippet<[FastGroupScrollLetterContext]>;
  locale?: string | string[];
  /** Controls how items are bucketed into sections and how those sections are ordered. */
  grouping?: Omit<GroupOptions<T>, 'locale'>;
  height?: string;
  /** Show the list's native scrollbar. The index rail still scrolls when hidden. */
  showScrollbar?: boolean;
  class?: string;
  indexLabel?: string;
  scrollBehavior?: ScrollBehavior;
  onActiveChange?: (label: string) => void;
};
