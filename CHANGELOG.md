# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- `empty` snippet, rendered in place of the list when nothing survives the filter.
- `listLabel`, so the list and the index rail no longer share one accessible name.
- `jumpLabel` and `jumpAnnouncement`, making the strings the component generates translatable.
- Unrecognised attributes now land on the root element, so `id`, `data-*` and
  `aria-describedby` work as they would on a `div`.
- Right-to-left support: `dir="rtl"` moves the rail to the inline-start edge and the
  drag bubble follows it, placed from a measurement rather than a mirrored constant.
- `bubble` snippet, which replaces the label that follows a drag down the rail. It is
  given the group under the pointer and whether that group has anything to show.
- `showBubble`, to turn that label off.
- `headingLevel`, so group headings match the surrounding document outline. This
  removes the documented limitation that they were always `<h2>`.
- `scrollToGroup(label, behavior?)` on the component instance, for jumping from your
  own code through `bind:this`.
- `--fast-group-scroll-heading-position` and `--fast-group-scroll-heading-backdrop-filter`,
  for headings that scroll away with their group or drop the blur.
- PageUp and PageDown in the listbox, stepping by a screenful of rows.
- `--fast-group-scroll-rail-touch-width`, the rail's minimum width under
  `(pointer: coarse)`. It defaults to `2.5rem`, so the rail is a usable target on a
  touchscreen without widening on a mouse.

### Changed

- One vocabulary for the buckets: they are *groups* everywhere. `sectionLabel` is now
  `groupLabel`, `getSection`/`sectionMap`/`sectionOrder` are `getGroup`/`groupMap`/`groupOrder`,
  `FastGroupScrollSection` is `FastGroupScrollGroup`, and `SectionLabelOptions` is
  `GroupLabelOptions`. `indexLabel` defaults to `Group index`.
- The Svelte peer range is `^5.20.0`; the component has always needed `$props.id()`.

### Fixed

- Groups sharing the final screenful could never become active: jumping to one scrolled
  correctly, then the scroll handler moved the marker back to an earlier group. Jumps now
  hold until the scroll settles, and reaching the bottom credits the last group.
- A filter that removed the focused row left the listbox with no tab stop at all.
- Rail keyboard navigation looked up buttons across the whole rail, which a `letter`
  snippet with nested elements could throw off.
- Dragging the rail no longer queues one live-region announcement per group crossed.
- The drag bubble was clipped by the component's own edge at either end of the rail —
  9px at the top, 11px at the bottom. It is now clamped inside.
- The drag bubble reported the last group the list moved to, not the one under the
  pointer, so dragging across groups the filter had emptied left it showing a stale
  letter. It now names the group being touched and greys out when that group is empty.
- Safari painted the sticky group heading over the drag bubble, because the heading's
  `backdrop-filter` outranked it. The list is now its own stacking context, so nothing
  inside it can compete with the rail or the bubble.
- A jump's letter was held for a fixed 700ms, which a smooth scroll or touch momentum
  can outlast; the marker then snapped back to an earlier group. The hold now counts
  from the last scroll event, and is dropped as soon as you touch the list yourself.
- The rail suppressed text selection but not the long-press callout or the tap
  highlight, both of which fired during a drag on touch.

## [0.1.0]

First public version.

### Added

- Index rail with tap, drag and keyboard navigation, and an active group that
  follows ordinary list scrolling.
- Locale-aware sorting and Unicode grouping, with diacritic folding and a `#` catch-all.
- Configurable bucketing through `grouping`: `getGroup`, `groupMap`, `groupOrder`,
  `foldDiacritics`, `groupDigits` and `otherLabel`.
- `item`, `heading` and `letter` snippets for full control of rendering.
- `filter` and `disabled` predicates. Grouping runs on the unfiltered items, so a search
  narrows the rows without the alphabet collapsing; emptied groups grey out in place.
- Single and multiple selection with listbox semantics, a bindable `selected` array and
  `onSelectionChange`.
- `onItemClick` for activatable rows without selection.
- Label thinning for indexes with more groups than the rail can print, keeping every
  group draggable and clickable.
- Themable through CSS variables read at their point of use, including rail width, marker
  shape, and row separator inset.
- shadcn-svelte registry item, generated from the component source.
- Showcase and usage documentation published to GitHub Pages.

[Unreleased]: https://github.com/prathje/fast-group-scroll-shadcn-svelte/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/prathje/fast-group-scroll-shadcn-svelte/releases/tag/v0.1.0
