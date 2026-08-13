# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.1.0]

First public version.

### Added

- Index rail with tap, drag and keyboard navigation, and an active section that
  follows ordinary list scrolling.
- Locale-aware sorting and Unicode grouping, with diacritic folding and a `#` catch-all.
- Configurable bucketing through `grouping`: `getSection`, `sectionMap`, `sectionOrder`,
  `foldDiacritics`, `groupDigits` and `otherLabel`.
- `item`, `heading` and `letter` snippets for full control of rendering.
- `filter` and `disabled` predicates. Grouping runs on the unfiltered items, so a search
  narrows the rows without the alphabet collapsing; emptied sections grey out in place.
- Single and multiple selection with listbox semantics, a bindable `selected` array and
  `onSelectionChange`.
- `onItemClick` for activatable rows without selection.
- Label thinning for indexes with more sections than the rail can print, keeping every
  section draggable and clickable.
- Themable through CSS variables read at their point of use, including rail width, marker
  shape, and row separator inset.
- shadcn-svelte registry item, generated from the component source.
- Showcase and usage documentation published to GitHub Pages.

[Unreleased]: https://github.com/prathje/fast-group-scroll-shadcn-svelte/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/prathje/fast-group-scroll-shadcn-svelte/releases/tag/v0.1.0
