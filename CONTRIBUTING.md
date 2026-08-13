# Contributing

Thanks for taking a look. This is a small project — an issue describing what you hit is
as useful as a pull request.

## Getting set up

```bash
nvm use          # Node 22, or anything >= 20.19
npm install
npm run dev      # http://localhost:5173
```

`npm run dev` regenerates the registry item first, so the showcase and the installable
component always come from the same source.

## Before opening a pull request

```bash
npm run check    # svelte-check, must be 0 errors and 0 warnings
npm test         # vitest
npm run build    # static site + registry item
```

CI runs exactly these, plus a check that `registry/fast-group-scroll.json` matches what
`scripts/build-registry.js` produces from the current source.

## How the repository fits together

| Path | What it is |
| --- | --- |
| `src/lib/fast-group-scroll/` | The component. The only files that get installed. |
| `src/routes/+page.svelte` | The showcase at the Pages URL, and the usage documentation. |
| `scripts/build-registry.js` | Turns the component source into the registry item. |
| `registry/fast-group-scroll.json` | Generated. Do not edit by hand — change the source. |
| `static/r/` | Generated at build time so Pages serves the registry item. Not in git. |

## Things worth knowing before you change the component

**The rail is measured, not assumed.** Drag targeting, the bubble position and the label
thinning all read real geometry through `getBoundingClientRect` and a `ResizeObserver`.
If you change the rail's box model, re-check it in a browser at a few heights — jsdom has
no layout, so the tests cannot catch a regression there.

**jsdom does not apply Svelte scoped styles.** Anything that depends on CSS has to be
verified in a real browser; the test suite deliberately asserts on classes and ARIA
instead, with a comment where that trade-off was made.

**Grouping runs on unfiltered items.** That is what stops the alphabet collapsing and
reflowing under someone's finger mid-search. Sections a filter empties stay in the rail,
greyed and `aria-disabled`. Please keep that property.

**Every visual knob is a CSS variable read at its point of use** — `var(--x, fallback)`
rather than a value declared on the root — so consumers can set it from any ancestor.
New styling should follow that, and land in the variable table in the README.

**Accessibility is part of the component, not a layer on top.** Rows render through three
static branches (option / button / plain) so the a11y linter can resolve the role. If you
find yourself reaching for a dynamic `role`, add a branch instead of a suppression.

## Known gap

There is no windowing — every row renders. Fine into the low thousands, not beyond.
Virtualisation is the one change that would need real design work, and it would have to
keep the measured rail behaviour intact.
