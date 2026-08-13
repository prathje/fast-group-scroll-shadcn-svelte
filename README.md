# shadcn-svelte Alphabet Index

An accessible A–Z fast-scroller for Svelte 5 and SvelteKit, designed to be copied into a
shadcn-svelte project.

**[Live demo and documentation →](https://prathje.github.io/alphabet-fast-scroll-example/)**

[![CI](https://github.com/prathje/alphabet-fast-scroll-example/actions/workflows/ci.yml/badge.svg)](https://github.com/prathje/alphabet-fast-scroll-example/actions/workflows/ci.yml)

> [!NOTE]
> **This component was vibe coded.** It has tests, and its layout behaviour was checked by
> measurement in a real browser, but it has not been through production use or an independent
> review. Read the source before you depend on it, and use it with care.

## Features

- Tap or drag across the index to jump between sections
- Floating letter indicator during pointer or touch dragging
- Active section follows ordinary list scrolling
- Arrow, Home, and End keyboard navigation
- Locale-aware sorting and Unicode letter grouping
- Customisable bucketing: override the mapping, remap labels, or fix the order
- Search, disabled entries, and single or multiple selection
- shadcn-svelte CSS variables with no runtime UI dependency
- Generic, type-safe item rendering through a Svelte snippet
- Respects reduced-motion preferences

## Install

This is not published to npm — it is a copy-in component, the way shadcn-svelte components
usually are. Either install it from the registry hosted alongside the demo:

```bash
npx shadcn-svelte@latest add https://prathje.github.io/alphabet-fast-scroll-example/r/alphabet-index.json
```

…or copy the three files in `src/lib/alphabet-index/` into
`$lib/components/ui/alphabet-index/`. There is no dependency beyond Svelte 5 itself.

## Usage

```svelte
<script lang="ts">
  import AlphabetIndex from '$lib/components/ui/alphabet-index/alphabet-index.svelte';

  const contacts = [
    { id: 1, name: 'Ada Lovelace' },
    { id: 2, name: 'Grace Hopper' }
  ];
</script>

<AlphabetIndex
  items={contacts}
  getKey={(contact) => contact.id}
  getLabel={(contact) => contact.name}
  locale="en"
  onActiveChange={(letter) => console.log(letter)}
>
  {#snippet item(contact)}
    <span>{contact.name}</span>
  {/snippet}
</AlphabetIndex>
```

## API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `T[]` | required | Items to sort and group. |
| `getKey` | `(item: T) => string \| number` | required | Stable keyed-each identity. |
| `getLabel` | `(item: T) => string` | required | Text used for sorting and grouping. |
| `item` | `Snippet<[T, AlphabetItemContext]>` | required | Row renderer, given `{ selected, disabled, index }`. |
| `heading` | `Snippet<[AlphabetHeadingContext<T>]>` | — | Section heading renderer, given `{ label, items, index }`. |
| `letter` | `Snippet<[AlphabetLetterContext]>` | — | Renders an index letter, replacing the default marker. |
| `locale` | `string \| string[]` | browser locale | Passed to `Intl.Collator` and case conversion. |
| `grouping` | `GroupOptions<T>` | `{}` | Bucketing and section order — see below. |
| `height` | `string` | `32rem` | Component height. |
| `showScrollbar` | `boolean` | `true` | Hide the list's native scrollbar without disabling scrolling. |
| `filter` | `(item: T) => boolean` | — | Hides non-matching items; see below. |
| `disabled` | `(item: T) => boolean` | — | Renders an item greyed and unselectable. |
| `selectionMode` | `'none' \| 'single' \| 'multiple'` | `none` | Turns the list into a listbox. |
| `selected` | `AlphabetItemKey[]` | `[]` | Bindable selected keys, an array in both modes. |
| `onSelectionChange` | `(keys, items) => void` | — | Fired after a selection change. |
| `onItemClick` | `(item, event) => void` | — | Makes rows activatable; fires on click, Enter and Space. |
| `class` | `string` | empty | Additional root class. |
| `indexLabel` | `string` | `Alphabetical index` | Accessible navigation label. |
| `scrollBehavior` | `ScrollBehavior` | `auto` | Behavior for click and keyboard jumps. Downgraded to `auto` under `prefers-reduced-motion`. |
| `onActiveChange` | `(label: string) => void` | — | Called when the active section changes. |

## Grouping

By default an item lands in the section of its first letter, uppercased for the
locale, with combining marks folded away — so `ábel` sits under `A`, next to the
`Ada` it already sorts beside. Anything with no usable leading letter, digits
included, falls into a single `#` bucket. Sections are ordered by the locale
collator with `#` last, so the order never depends on the incoming item order.

Every part of that is a default you can replace through `grouping`:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `foldDiacritics` | `boolean` | `true` | When `false`, `ábel` gets its own `Á` section. |
| `groupDigits` | `boolean` | `true` | When `false`, digits get one section each. |
| `otherLabel` | `string` | `#` | Label of the catch-all section, always sorted last. |
| `sectionMap` | `Record<string, string> \| (label: string) => string` | — | Remaps computed labels. |
| `getSection` | `(item: T, label: string) => string` | — | Replaces the first-letter rule outright. |
| `sectionOrder` | `string[]` | — | These sections lead, in this order; the rest follow in locale order. |

```svelte
<!-- Merge Ø into O, and give numbers their own bucket at the end -->
<AlphabetIndex {items} {getKey} {getLabel} grouping={{ sectionMap: { 'Ø': 'O' }, otherLabel: '0-9' }} />

<!-- Bucket by something else entirely -->
<AlphabetIndex
  {items}
  {getKey}
  {getLabel}
  grouping={{ getSection: (contact) => contact.team, sectionOrder: ['Research', 'Design'] }}
/>
```

`sectionLabel` and `groupItems` are exported too, if you want to build on the
default rule rather than replace it.

## Searching

The component does not ship a search box — bring your own input and pass a predicate.
Grouping runs on the *unfiltered* items, so a search narrows the rows without the
alphabet collapsing and reflowing under the user's finger. A section that a search
empties stays in the rail, greyed and `aria-disabled`, and will not scroll anywhere.

```svelte
<script>
  let query = $state('');
</script>

<input bind:value={query} placeholder="Filter names…" />

<AlphabetIndex
  {items}
  {getKey}
  {getLabel}
  filter={(contact) => contact.name.toLowerCase().includes(query.toLowerCase())}
>…</AlphabetIndex>
```

`disabled` is the other half: those rows stay visible but cannot be selected or
activated, and a section whose every visible row is disabled greys out too.

## Selection

`selectionMode` turns the list into a proper listbox — `role="listbox"` on the scroller,
`role="option"` with `aria-selected` on each row, `role="group"` on each section, roving
tab stops, arrow/Home/End navigation, and Space or Enter to toggle. `selected` is
bindable and always an array, including in `single` mode.

```svelte
<script>
  let picked = $state([]);
</script>

<AlphabetIndex {items} {getKey} {getLabel} selectionMode="multiple" bind:selected={picked}>
  {#snippet item(contact, { selected, disabled })}
    <span class:done={selected}>{contact.name}</span>
  {/snippet}
</AlphabetIndex>
```

Use `onItemClick` on its own when rows should be actionable without being selectable —
it makes each row a `role="button"` and fires on click, Enter and Space. With a
`selectionMode` set, it fires after the toggle. Neither fires for a disabled row.

## Styling

The rail sits beside the list's scrollbar rather than over it, and carries no chrome
until you drag it. Everything visual is a CSS variable, read with a fallback so you can
set it on the component or on any ancestor:

| Variable | Default | Description |
| --- | --- | --- |
| `--alphabet-index-rail-width` | `1.75rem` | Minimum rail width; it grows to fit longer labels. |
| `--alphabet-index-rail-max-width` | `40%` | Width at which labels start to ellipsize. |
| `--alphabet-index-rail-gap` | `.25rem` | Gap either side of the rail. |
| `--alphabet-index-rail-radius` | `9999px` | Shape of the rail's drag tint. |
| `--alphabet-index-drag-background` | `--muted` | Rail tint while dragging. |
| `--alphabet-index-letter-color` | `--muted-foreground` | Inactive letters. |
| `--alphabet-index-letter-hover-color` | `--foreground` | Hovered letter. |
| `--alphabet-index-active-background` | `--primary` | Fill of the active marker. |
| `--alphabet-index-active-color` | `--primary-foreground` | Active letter's text. |
| `--alphabet-index-active-border` | `0 solid transparent` | Border shorthand for the marker. |
| `--alphabet-index-active-size` | `1.15rem` | Minimum marker size; it grows around longer labels. |
| `--alphabet-index-active-radius` | `9999px` | Marker shape. |
| `--alphabet-index-bubble-size` | `3.5rem` | Minimum size of the drag bubble. |
| `--alphabet-index-bubble-radius` | `1rem` | Drag bubble shape. |
| `--alphabet-index-bubble-background` | `--primary` | Drag bubble fill. |
| `--alphabet-index-bubble-color` | `--primary-foreground` | Drag bubble text. |
| `--alphabet-index-bubble-font-size` | `1.5rem` | Drag bubble text size. |
| `--alphabet-index-heading-background` | `--muted` | Sticky section heading fill. |
| `--alphabet-index-heading-color` | inherited | Section heading text. |
| `--alphabet-index-heading-padding` | `.5rem 1rem` | Section heading padding. |
| `--alphabet-index-heading-font-size` | `.75rem` | Section heading text size. |
| `--alphabet-index-row-padding-block` | `.75rem` | Row height. |
| `--alphabet-index-row-padding-inline` | `1rem` | Row inset. |
| `--alphabet-index-row-font-size` | `.875rem` | Row text size. |
| `--alphabet-index-row-border-color` | `--border` | Row separator colour. |
| `--alphabet-index-row-separator-inset` | `0` | Inset of the separator, as `inset-inline`. `0` aligns it with the heading rule; one value insets both ends; two values inset each end, so `3.6rem 0` gives an iOS-style rule that starts at the text and runs to the edge. |
| `--alphabet-index-row-hover-background` | `--muted` | Hovered selectable row. |
| `--alphabet-index-row-selected-background` | `--accent` | Selected row. |
| `--alphabet-index-disabled-opacity` | `.45` | Disabled rows and greyed letters. |

A ring instead of a filled marker, for example:

```svelte
<div style="
  --alphabet-index-active-background: transparent;
  --alphabet-index-active-border: 1.5px solid hsl(258 90% 55%);
  --alphabet-index-active-color: hsl(258 90% 45%);
">
  <AlphabetIndex {items} {getKey} {getLabel}>…</AlphabetIndex>
</div>
```

For full control, the `letter` snippet replaces the default rendering. It receives
`{ label, active, index, labelled }` — honour `labelled` so your renderer degrades the
same way the default does when the rail runs short.

## Long indexes

When there are more sections than the rail has room to print, every section keeps its own
row — so dragging, clicking and keyboard focus still reach all of them — and only the
printed labels thin out, with a dot standing in for the rest. The first, last and active
labels always print. Nothing is ever clipped.

## Known limitations

- Every row is rendered; there is no windowing. That is fine for the few thousand rows a
  contact list reaches, but a much larger list will want virtualisation.
- Section headings render as `<h2>`, which is not configurable yet. If the component sits
  under a deeper heading in your page, the hierarchy will be off.
- Vibe coded, and not yet used in production. See the note at the top.

## Development

```bash
nvm use          # Node 22, or anything >= 20.19
npm install
npm run dev      # showcase at http://localhost:5173

npm run check    # svelte-check
npm test         # vitest
npm run build    # static site into build/, registry item into registry/ and static/r/
```

`registry/alphabet-index.json` is generated from the component source during the build,
which keeps what people install from drifting away from what the tests run against. CI
fails if the committed copy is out of date.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how the repository fits together and what to
watch out for when changing the component, and [CHANGELOG.md](CHANGELOG.md) for what has
changed.

## Deploying the showcase

`.github/workflows/pages.yml` builds the site and publishes it to GitHub Pages on every
push to `main`. It needs Pages enabled once, under **Settings → Pages → Build and
deployment → Source: GitHub Actions**. The workflow passes the repository name in as
`BASE_PATH`, so the site works from `/<repo>` without any local configuration.

The registry item is served from the same deployment at `/r/alphabet-index.json`, which is
the URL in the install command above.

## License

MIT — see [LICENSE](LICENSE).
