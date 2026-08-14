import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type FastGroupScrollGroup<T> = {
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
  /** True when the group has nothing selectable, e.g. filtered away or all disabled. */
  disabled: boolean;
};

export type FastGroupScrollBubbleContext = {
  label: string;
  /** True when that group has nothing to scroll to, so the list stayed where it was. */
  disabled: boolean;
};

export type GroupLabelOptions = {
  locale?: string | string[];
  /** Fold combining marks, so `ábel` buckets under `A`. Default `true`. */
  foldDiacritics?: boolean;
  /** Send digit-leading values to `otherLabel` instead of a per-digit group. Default `true`. */
  groupDigits?: boolean;
  /** Catch-all group for values with no usable leading letter. Default `#`. */
  otherLabel?: string;
};

export type GroupOptions<T> = GroupLabelOptions & {
  /** Map an item straight to a group label, bypassing the default first-letter rule. */
  getGroup?: (item: T, label: string) => string;
  /** Remap computed labels, e.g. `{ 'Ø': 'O' }`. Applied after `getGroup`. */
  groupMap?: Record<string, string> | ((label: string) => string);
  /** These groups lead, in this order; the rest follow in locale order. */
  groupOrder?: string[];
};

/**
 * Anything not listed below lands on the root element, so `id`, `data-*`, `aria-describedby`
 * and the like work as they would on a plain `div`. `children` is excluded: rows come from
 * the `item` snippet, and a stray default snippet would render outside the scroll container.
 */
export type FastGroupScrollProps<T> = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  items: T[];
  getKey: (item: T) => FastGroupScrollItemKey;
  getLabel: (item: T) => string;
  item: Snippet<[T, FastGroupScrollItemContext]>;
  /**
   * Hides items that fail the predicate. They still count towards the alphabet, so a
   * group emptied by a search stays in the rail and greys out instead of vanishing.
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
  /** Renders a group heading's contents. Phrasing content only — it stays inside the `h2`. */
  heading?: Snippet<[FastGroupScrollHeadingContext<T>]>;
  /** Renders an index letter. Replaces the default marker, so style the active state yourself. */
  letter?: Snippet<[FastGroupScrollLetterContext]>;
  /**
   * Renders in place of the list when every group is empty — a `filter` that matched
   * nothing, or no `items` at all. Without it the list is simply blank.
   */
  empty?: Snippet;
  /**
   * Renders the label that follows the finger while the rail is being dragged. Given
   * the group under the pointer, which is not always the one the list moved to.
   */
  bubble?: Snippet<[FastGroupScrollBubbleContext]>;
  /** Heading element for each group. Match the surrounding document outline. Default 2. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Show the label that follows a drag down the rail. Default true. */
  showBubble?: boolean;
  locale?: string | string[];
  /** Controls how items are bucketed into groups and how those groups are ordered. */
  grouping?: Omit<GroupOptions<T>, 'locale'>;
  height?: string;
  /** Show the list's native scrollbar. The index rail still scrolls when hidden. */
  showScrollbar?: boolean;
  /** Accessible name for the index rail. */
  indexLabel?: string;
  /** Accessible name for the list itself, used when `selectionMode` makes it a listbox. */
  listLabel?: string;
  /** Accessible name for one rail button. Default `` `Jump to ${label}` ``. */
  jumpLabel?: (label: string) => string;
  /** What the live region says after a jump. Default `` `Group ${label}` ``. */
  jumpAnnouncement?: (label: string) => string;
  scrollBehavior?: ScrollBehavior;
  onActiveChange?: (label: string) => void;
};
