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
