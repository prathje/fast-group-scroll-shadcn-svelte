# shadcn-svelte Fast Group Scroll

An accessible fast scroller for long grouped lists in Svelte 5 and SvelteKit — A–Z out of
the box, or grouped by whatever you like. Designed to be copied into a shadcn-svelte
project.

**[Live demo and documentation →](https://prathje.github.io/fast-group-scroll-shadcn-svelte/)**

[![CI](https://github.com/prathje/fast-group-scroll-shadcn-svelte/actions/workflows/ci.yml/badge.svg)](https://github.com/prathje/fast-group-scroll-shadcn-svelte/actions/workflows/ci.yml)

> [!NOTE]
> **This component was vibe coded.** It has tests, and its layout behaviour was checked by
> measurement in a real browser, but it has not been through production use or an independent
> review. Read the source before you depend on it, and use it with care.

## Features

- Tap or drag across the index to jump between groups
- Floating letter indicator during pointer or touch dragging
- Active group follows ordinary list scrolling
- Arrow, Home, End, PageUp and PageDown keyboard navigation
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
npx shadcn-svelte@latest add https://prathje.github.io/fast-group-scroll-shadcn-svelte/r/fast-group-scroll.json
```

…or copy the three files in `src/lib/fast-group-scroll/` into
`$lib/components/ui/fast-group-scroll/`. There is no dependency beyond Svelte 5 itself.

## Usage

```svelte
<script lang="ts">
  import FastGroupScroll from '$lib/components/ui/fast-group-scroll/fast-group-scroll.svelte';

  const contacts = [
    { id: 1, name: 'Ada Lovelace' },
    { id: 2, name: 'Grace Hopper' }
  ];
</script>

<FastGroupScroll
  items={contacts}
  getKey={(contact) => contact.id}
  getLabel={(contact) => contact.name}
  locale="en"
  onActiveChange={(letter) => console.log(letter)}
>
  {#snippet item(contact)}
    <span>{contact.name}</span>
  {/snippet}
</FastGroupScroll>
```

## API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `T[]` | required | Items to sort and group. |
| `getKey` | `(item: T) => string \| number` | required | Stable keyed-each identity. |
| `getLabel` | `(item: T) => string` | required | Text used for sorting and grouping. |
| `item` | `Snippet<[T, FastGroupScrollItemContext]>` | required | Row renderer, given `{ selected, disabled, index }`. |
| `heading` | `Snippet<[FastGroupScrollHeadingContext<T>]>` | — | Group heading renderer, given `{ label, items, index }`. |
| `letter` | `Snippet<[FastGroupScrollLetterContext]>` | — | Renders an index letter, replacing the default marker. |
| `empty` | `Snippet` | — | Shown in place of the list when nothing survives the filter. |
| `bubble` | `Snippet<[FastGroupScrollBubbleContext]>` | — | Replaces the label that follows a drag, given `{ label, disabled }`. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `2` | Heading element for each group. Match the surrounding outline. |
| `showBubble` | `boolean` | `true` | Show the label that follows a drag down the rail. |
| `locale` | `string \| string[]` | browser locale | Passed to `Intl.Collator` and case conversion. |
| `grouping` | `GroupOptions<T>` | `{}` | Bucketing and group order — see below. |
| `height` | `string` | `32rem` | Component height. |
| `showScrollbar` | `boolean` | `true` | Hide the list's native scrollbar without disabling scrolling. |
| `filter` | `(item: T) => boolean` | — | Hides non-matching items; see below. |
| `disabled` | `(item: T) => boolean` | — | Renders an item greyed and unselectable. |
| `selectionMode` | `'none' \| 'single' \| 'multiple'` | `none` | Turns the list into a listbox. |
| `selected` | `FastGroupScrollItemKey[]` | `[]` | Bindable selected keys, an array in both modes. |
| `onSelectionChange` | `(keys, items) => void` | — | Fired after a selection change. |
| `onItemClick` | `(item, event) => void` | — | Makes rows activatable; fires on click, Enter and Space. |
| `class` | `string` | empty | Additional root class. |
| `indexLabel` | `string` | `Group index` | Accessible name for the index rail. |
| `listLabel` | `string` | `Grouped list` | Accessible name for the list, used when it is a listbox. |
| `jumpLabel` | `(label: string) => string` | `` `Jump to ${label}` `` | Accessible name for one rail button. |
| `jumpAnnouncement` | `(label: string) => string` | `` `Group ${label}` `` | What the live region says after a jump. |
| `scrollBehavior` | `ScrollBehavior` | `auto` | Behavior for click and keyboard jumps. Downgraded to `auto` under `prefers-reduced-motion`. |
| `onActiveChange` | `(label: string) => void` | — | Called when the active group changes. |

Anything else — `id`, `data-*`, `aria-describedby`, `dir` — lands on the root element.
`jumpLabel` and `jumpAnnouncement` exist so the three strings the component
generates can be translated; every other string comes from your own snippets.

The component instance exposes one method, for jumping to a group from your own
code:

```svelte
<script>
  let list;
</script>

<button onclick={() => list.scrollToGroup('M')}>Go to M</button>
<FastGroupScroll bind:this={list} {items} {getKey} {getLabel}>…</FastGroupScroll>
```

`scrollToGroup(label, behavior?)` resolves once the row is on screen, and does
nothing for a group the filter has emptied.

## Grouping

By default an item lands in the group of its first letter, uppercased for the
locale, with combining marks folded away — so `ábel` sits under `A`, next to the
`Ada` it already sorts beside. Anything with no usable leading letter, digits
included, falls into a single `#` bucket. Groups are ordered by the locale
collator with `#` last, so the order never depends on the incoming item order.

Every part of that is a default you can replace through `grouping`:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `foldDiacritics` | `boolean` | `true` | When `false`, `ábel` gets its own `Á` group. |
| `groupDigits` | `boolean` | `true` | When `false`, digits get one group each. |
| `otherLabel` | `string` | `#` | Label of the catch-all group, always sorted last. |
| `groupMap` | `Record<string, string> \| (label: string) => string` | — | Remaps computed labels. |
| `getGroup` | `(item: T, label: string) => string` | — | Replaces the first-letter rule outright. |
| `groupOrder` | `string[]` | — | These groups lead, in this order; the rest follow in locale order. |

```svelte
<!-- Merge Ø into O, and give numbers their own bucket at the end -->
<FastGroupScroll {items} {getKey} {getLabel} grouping={{ groupMap: { 'Ø': 'O' }, otherLabel: '0-9' }} />

<!-- Bucket by something else entirely -->
<FastGroupScroll
  {items}
  {getKey}
  {getLabel}
  grouping={{ getGroup: (contact) => contact.team, groupOrder: ['Research', 'Design'] }}
/>
```

`groupLabel` and `groupItems` are exported too, if you want to build on the
default rule rather than replace it.

## Searching

The component does not ship a search box — bring your own input and pass a predicate.
Grouping runs on the *unfiltered* items, so a search narrows the rows without the
alphabet collapsing and reflowing under the user's finger. A group that a search
empties stays in the rail, greyed and `aria-disabled`, and will not scroll anywhere.

```svelte
<script>
  let query = $state('');
</script>

<input bind:value={query} placeholder="Filter names…" />

<FastGroupScroll
  {items}
  {getKey}
  {getLabel}
  filter={(contact) => contact.name.toLowerCase().includes(query.toLowerCase())}
>…</FastGroupScroll>
```

`disabled` is the other half: those rows stay visible but cannot be selected or
activated, and a group whose every visible row is disabled greys out too.

## Selection

`selectionMode` turns the list into a proper listbox — `role="listbox"` on the scroller,
`role="option"` with `aria-selected` on each row, `role="group"` on each group, roving
tab stops, arrow/Home/End/PageUp/PageDown navigation, and Space or Enter to toggle. `selected` is
bindable and always an array, including in `single` mode.

```svelte
<script>
  let picked = $state([]);
</script>

<FastGroupScroll {items} {getKey} {getLabel} selectionMode="multiple" bind:selected={picked}>
  {#snippet item(contact, { selected, disabled })}
    <span class:done={selected}>{contact.name}</span>
  {/snippet}
</FastGroupScroll>
```

Use `onItemClick` on its own when rows should be actionable without being selectable —
it makes each row a `role="button"` and fires on click, Enter and Space. With a
`selectionMode` set, it fires after the toggle. Neither fires for a disabled row.

## Styling

The rail is a column of the layout rather than an overlay, so it never covers the list's
scrollbar, and it carries no chrome until you drag it. Where that scrollbar lands is the
platform's call, not the component's: macOS draws an overlay bar on top of the rows when
you scroll with a trackpad, and a classic bar in a gutter of its own when a mouse is
attached. Set `showScrollbar={false}` if you would rather the rail were the only
affordance. Everything visual is a CSS variable, read with a fallback so you can set it
on the component or on any ancestor:

| Variable | Default | Description |
| --- | --- | --- |
| `--fast-group-scroll-rail-width` | `1.75rem` | Minimum rail width; it grows to fit longer labels. |
| `--fast-group-scroll-rail-touch-width` | `2.5rem` | Minimum rail width under `(pointer: coarse)`. |
| `--fast-group-scroll-rail-max-width` | `40%` | Width at which labels start to ellipsize. |
| `--fast-group-scroll-rail-gap` | `.25rem` | Gap either side of the rail. |
| `--fast-group-scroll-rail-radius` | `9999px` | Shape of the rail's drag tint. |
| `--fast-group-scroll-drag-background` | `--muted` | Rail tint while dragging. |
| `--fast-group-scroll-letter-color` | `--muted-foreground` | Inactive letters. |
| `--fast-group-scroll-letter-hover-color` | `--foreground` | Hovered letter. |
| `--fast-group-scroll-active-background` | `--primary` | Fill of the active marker. |
| `--fast-group-scroll-active-color` | `--primary-foreground` | Active letter's text. |
| `--fast-group-scroll-active-border` | `0 solid transparent` | Border shorthand for the marker. |
| `--fast-group-scroll-active-size` | `1.15rem` | Minimum marker size; it grows around longer labels. |
| `--fast-group-scroll-active-radius` | `9999px` | Marker shape. |
| `--fast-group-scroll-bubble-size` | `3.5rem` | Minimum size of the drag bubble. |
| `--fast-group-scroll-bubble-radius` | `1rem` | Drag bubble shape. |
| `--fast-group-scroll-bubble-background` | `--primary` | Drag bubble fill. |
| `--fast-group-scroll-bubble-color` | `--primary-foreground` | Drag bubble text. |
| `--fast-group-scroll-bubble-font-size` | `1.5rem` | Drag bubble text size. |
| `--fast-group-scroll-heading-background` | `--muted` | Sticky group heading fill. |
| `--fast-group-scroll-heading-position` | `sticky` | Set to `static` for headings that scroll away with their group. |
| `--fast-group-scroll-heading-backdrop-filter` | `blur(8px)` | Set to `none` for a flat heading bar. |
| `--fast-group-scroll-heading-color` | inherited | Group heading text. |
| `--fast-group-scroll-heading-padding` | `.5rem 1rem` | Group heading padding. |
| `--fast-group-scroll-heading-font-size` | `.75rem` | Group heading text size. |
| `--fast-group-scroll-row-padding-block` | `.75rem` | Row height. |
| `--fast-group-scroll-row-padding-inline` | `1rem` | Row inset. |
| `--fast-group-scroll-row-font-size` | `.875rem` | Row text size. |
| `--fast-group-scroll-row-border-color` | `--border` | Row separator colour. |
| `--fast-group-scroll-row-separator-inset` | `0` | Inset of the separator, as `inset-inline`. `0` aligns it with the heading rule; one value insets both ends; two values inset each end, so `3.6rem 0` gives an iOS-style rule that starts at the text and runs to the edge. |
| `--fast-group-scroll-row-hover-background` | `--muted` | Hovered selectable row. |
| `--fast-group-scroll-row-selected-background` | `--accent` | Selected row. |
| `--fast-group-scroll-disabled-opacity` | `.45` | Disabled rows and greyed letters. |

A ring instead of a filled marker, for example:

```svelte
<div style="
  --fast-group-scroll-active-background: transparent;
  --fast-group-scroll-active-border: 1.5px solid hsl(258 90% 55%);
  --fast-group-scroll-active-color: hsl(258 90% 45%);
">
  <FastGroupScroll {items} {getKey} {getLabel}>…</FastGroupScroll>
</div>
```

For full control, the `letter` snippet replaces the default rendering. It receives
`{ label, active, index, labelled }` — honour `labelled` so your renderer degrades the
same way the default does when the rail runs short.

## Long indexes

When there are more groups than the rail has room to print, every group keeps its own
row — so dragging, clicking and keyboard focus still reach all of them — and only the
printed labels thin out, with a dot standing in for the rest. The first, last and active
labels always print. Nothing is ever clipped.

## Right to left

`dir="rtl"` is all it takes. The rail moves to the inline-start edge with the flex
row, and the drag bubble is placed from a measurement of the viewport's padding box
rather than from a mirrored constant, so it clears the rail and the scroll track on
whichever side they end up. `jumpLabel` and `jumpAnnouncement` translate the two
strings the component generates.

```svelte
<FastGroupScroll
  dir="rtl"
  {items}
  {getKey}
  {getLabel}
  locale="ar"
  indexLabel="فهرس المجموعات"
  jumpLabel={(label) => `انتقل إلى ${label}`}
>
  {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
</FastGroupScroll>
```

## Touch

Everything is driven by pointer events, so a finger and a mouse take the same path
through the code and there is no separate touch mode to configure. What the component
does on its own:

- The rail sets `touch-action: none`, so dragging it scrolls the list instead of the
  page, and captures the pointer, so the drag survives sliding off the rail.
- Under `(pointer: coarse)` the rail widens to `--fast-group-scroll-rail-touch-width`
  (`2.5rem`), which is a target a thumb can actually hit. Raise it for a bigger one.
- Text selection, the long-press callout and the grey tap flash are all suppressed on
  the rail, so a slow drag does not turn into a selection.
- `overscroll-behavior: contain` keeps a flick at the end of the list from scrolling
  the page behind it.
- A jump holds its letter until the scrolling it started actually stops, so momentum
  after a flick does not drag the marker back, and touching the list hands control
  straight back to you.

Worth knowing: the rail is deliberately narrow, so on a phone give it room —
`height`, `--fast-group-scroll-rail-touch-width` and
`--fast-group-scroll-row-padding-block` are the three worth setting for a small
screen. There is no haptic feedback; iOS does not expose the Vibration API, and
`onActiveChange` is there if you want to add your own on Android.

## Known limitations

- Every row is rendered; there is no windowing. That is fine for the few thousand rows a
  contact list reaches, but a much larger list will want virtualisation.
- The rail maps the whole alphabet onto its own height, so a very tall list on a short
  rail moves in coarse jumps. Every fast scroller makes that trade.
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

`registry/fast-group-scroll.json` is generated from the component source during the build,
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

The registry item is served from the same deployment at `/r/fast-group-scroll.json`, which is
the URL in the install command above.

## License

MIT — see [LICENSE](LICENSE).
