<script lang="ts" generics="T">
  import { tick } from 'svelte';
  import type { FastGroupScrollProps } from './types.js';
  import { groupItems } from './group.js';

  let {
    items,
    getKey,
    getLabel,
    item,
    heading: headingSnippet,
    letter: letterSnippet,
    empty: emptySnippet,
    bubble: bubbleSnippet,
    headingLevel = 2,
    showBubble = true,
    locale,
    grouping,
    filter,
    disabled,
    selectionMode = 'none',
    selected = $bindable([]),
    onSelectionChange,
    onItemClick,
    height = '32rem',
    showScrollbar = true,
    class: className = '',
    indexLabel = 'Group index',
    listLabel = 'Grouped list',
    jumpLabel = (label: string) => `Jump to ${label}`,
    jumpAnnouncement = (label: string) => `Group ${label}`,
    scrollBehavior = 'auto',
    onActiveChange,
    ...rest
  }: FastGroupScrollProps<T> = $props();

  const uid = $props.id();

  let root: HTMLElement;
  let viewport: HTMLElement;
  let indexBar: HTMLElement;
  let active = $state('');
  let announcement = $state('');
  let dragging = $state(false);
  let bubbleTop = $state(0);
  let bubbleInset = $state(0);
  // Which row of the rail the pointer is on, which is not always where the list went:
  // a group the filter emptied has nothing to scroll to, and the bubble says so.
  let bubbleIndex = $state(-1);
  let groupNodes = new Map<string, HTMLElement>();
  let frame = 0;
  // Measured once per drag: the bar's content box, plus the origin the bubble is positioned against.
  let track = { top: 0, height: 1, rootTop: 0 };
  let railHeight = $state(0);
  let optionFocus = $state(0);
  // Set by an explicit jump and held until the scroll it triggered has settled, so the
  // scroll handler cannot overwrite the letter the user just asked for.
  let pinned = $state('');
  let pinTimer: ReturnType<typeof setTimeout>;

  // Smallest row that still fits a legible glyph; below this, labels are thinned out.
  const MIN_LABELLED_ROW = 14;
  // How long a jump keeps its letter once the scrolling stops. Only a fallback: it is
  // re-armed on every scroll event, so a slow smooth scroll or touch momentum still holds.
  const PIN_TIMEOUT = 700;

  const selecting = $derived(selectionMode !== 'none');
  // Rows become focusable and activatable when there is anything to activate.
  const clickable = $derived(!selecting && Boolean(onItemClick));
  const selectedKeys = $derived(new Set(selected));

  // Grouped from the unfiltered items, so the rail keeps a stable alphabet while a
  // search narrows the list. Each group then reports what survived the filter.
  const groups = $derived(
    groupItems(items, getLabel, { locale, ...grouping }).map((group) => {
      const visible = filter ? group.items.filter(filter) : group.items;
      return {
        label: group.label,
        items: visible,
        empty: visible.length === 0,
        // Nothing here to act on: filtered away entirely, or every survivor disabled.
        inactive: visible.length === 0 || (disabled ? visible.every(disabled) : false)
      };
    })
  );
  const filled = $derived(groups.filter((group) => !group.empty));
  const letters = $derived(groups.map((group) => group.label));
  const visibleItems = $derived(filled.flatMap((group) => group.items));
  // Built once per change; looking each row up with indexOf would be quadratic.
  const optionIndex = $derived(new Map(visibleItems.map((entry, index) => [getKey(entry), index])));
  // A filter can strip out the row that held the roving tab stop. Clamping here rather than
  // writing back to `optionFocus` keeps the listbox reachable by Tab without losing the
  // original position if the filter is cleared again.
  const optionTabStop = $derived(Math.min(optionFocus, Math.max(visibleItems.length - 1, 0)));
  // `active` is only set once the mount effect runs, so fall back to the first
  // letter — otherwise server-rendered markup has no tab stop in the index at all.
  const tabStop = $derived(active || letters[0] || '');
  // Before the first pointer move, and for a bubble shown some other way, the active
  // group is the honest answer.
  const bubbleGroup = $derived(groups[bubbleIndex] ?? groups.find((group) => group.label === active));
  const headingTag = $derived(`h${headingLevel}`);

  // Every letter keeps its own row, so drag mapping, clicks and focus still reach all
  // of them; only the printed labels thin out when there is no room. 1 = show every one.
  const labelStep = $derived.by(() => {
    if (!railHeight || letters.length === 0) return 1;
    const capacity = Math.max(Math.floor(railHeight / MIN_LABELLED_ROW), 1);
    return Math.max(Math.ceil(letters.length / capacity), 1);
  });

  // The first, last and active letters always print, so the rail still reads as an alphabet.
  function showsLabel(label: string, index: number) {
    return labelStep === 1 || index % labelStep === 0 || index === letters.length - 1 || label === active;
  }

  $effect(() => {
    // Track the first group that actually has rows, so a search never leaves the
    // active letter pointing at a group that is no longer rendered.
    const available = filled.map((group) => group.label);
    if (available.length && !available.includes(active)) setActive(available[0]);
  });

  $effect(() => () => {
    cancelAnimationFrame(frame);
    clearTimeout(pinTimer);
  });

  $effect(() => {
    if (!indexBar || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      railHeight = entry.contentRect.height;
    });
    observer.observe(indexBar);
    return () => observer.disconnect();
  });

  function setActive(label: string) {
    if (!label || label === active) return;
    active = label;
    onActiveChange?.(label);
  }

  function reducedMotion() {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // The last few groups can sit inside the final screenful, so scrolling to them clamps
  // short of their offsetTop and the scroll handler would immediately pick an earlier
  // letter. Holding the choice until the scroll settles is what makes those letters land.
  function releasePin() {
    clearTimeout(pinTimer);
    viewport?.removeEventListener('scrollend', releasePin);
    // The jump's own scroll events have already queued a recompute that would run after
    // this release and undo the jump. Drop it; a later scroll schedules its own.
    cancelAnimationFrame(frame);
    pinned = '';
  }

  function pin(label: string) {
    pinned = label;
    clearTimeout(pinTimer);
    // scrollend is not universal yet, and it never fires when the position did not change.
    pinTimer = setTimeout(releasePin, PIN_TIMEOUT);
    viewport?.addEventListener('scrollend', releasePin, { once: true });
  }

  // The user has taken the list over, so whatever the last jump asked for no longer
  // applies. Waiting for the pin to lapse would freeze the letter mid-gesture.
  function releasePinOnInput() {
    if (pinned) releasePin();
  }

  export async function scrollToGroup(label: string, behavior: ScrollBehavior = scrollBehavior) {
    await goTo(label, behavior);
  }

  async function goTo(label: string, behavior = scrollBehavior) {
    // A group filtered down to nothing has no rows to scroll to.
    if (groups.find((group) => group.label === label)?.empty) return;

    let target = groupNodes.get(label);
    if (!target) {
      // Only pay for a tick when the group has not been registered yet.
      await tick();
      target = groupNodes.get(label);
    }
    if (!target || !viewport) return;
    pin(label);
    // `.viewport` is the offsetParent, so offsetTop is already the scroll position.
    viewport.scrollTo({ top: target.offsetTop, behavior: reducedMotion() ? 'auto' : behavior });
    setActive(label);
    // While dragging, the bubble reports the position; announcing every letter crossed
    // would queue dozens of messages. pointerEnd announces where the drag finished.
    if (!dragging) announcement = jumpAnnouncement(label);
  }

  function isDisabled(entry: T) {
    return disabled?.(entry) ?? false;
  }

  function activate(entry: T, event: MouseEvent | KeyboardEvent) {
    if (isDisabled(entry)) return;
    toggle(entry);
    onItemClick?.(entry, event);
  }

  function toggle(entry: T) {
    if (!selecting || isDisabled(entry)) return;
    const key = getKey(entry);
    const has = selectedKeys.has(key);
    const next =
      selectionMode === 'single'
        ? has
          ? []
          : [key]
        : has
          ? selected.filter((candidate) => candidate !== key)
          : [...selected, key];

    selected = next;
    const lookup = new Set(next);
    onSelectionChange?.(next, items.filter((candidate) => lookup.has(getKey(candidate))));
  }

  function focusOption(index: number) {
    if (visibleItems.length === 0) return;
    const clamped = Math.min(Math.max(index, 0), visibleItems.length - 1);
    optionFocus = clamped;
    viewport?.querySelector<HTMLElement>(`[data-option="${clamped}"]`)?.focus();
  }

  function pageSize() {
    const row = viewport?.querySelector<HTMLElement>('[data-option]');
    if (!row || !viewport) return 10;
    return Math.max(Math.floor(viewport.clientHeight / Math.max(row.offsetHeight, 1)) - 1, 1);
  }

  function optionKeydown(event: KeyboardEvent, index: number) {
    if (!selecting) return;
    if (event.key === 'ArrowDown') focusOption(index + 1);
    else if (event.key === 'ArrowUp') focusOption(index - 1);
    else if (event.key === 'Home') focusOption(0);
    else if (event.key === 'End') focusOption(visibleItems.length - 1);
    // A screenful is whatever fits; rows are a uniform height unless the item snippet
    // says otherwise, so one row's height is a fair measure of how far a page goes.
    else if (event.key === 'PageDown') focusOption(index + pageSize());
    else if (event.key === 'PageUp') focusOption(index - pageSize());
    else if (event.key === ' ' || event.key === 'Enter') activate(visibleItems[index], event);
    else return;
    event.preventDefault();
  }

  function clickableKeydown(event: KeyboardEvent, entry: T) {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    activate(entry, event);
  }

  function registerGroup(node: HTMLElement, label: string) {
    // Safe without an `update`: the each block is keyed by label, so a node never changes group.
    groupNodes.set(label, node);
    return { destroy: () => groupNodes.delete(label) };
  }

  function updateActiveFromScroll() {
    // Still moving under the jump that set the pin. A smooth scroll runs past half a
    // second on its own, and touch momentum longer again, so the timeout counts from
    // the last scroll event rather than from the jump.
    if (pinned) {
      clearTimeout(pinTimer);
      pinTimer = setTimeout(releasePin, PIN_TIMEOUT);
    }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!viewport || dragging || pinned) return;

      // Everything left in the final screenful shares one scroll position, so the rule
      // below can never reach past the first of them. At the bottom, credit the last
      // group instead — otherwise the tail of the index is permanently unreachable.
      if (viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= 1) {
        setActive(filled.at(-1)?.label ?? '');
        return;
      }

      const threshold = viewport.scrollTop + 8;
      let current = filled[0]?.label ?? '';
      for (const group of filled) {
        const node = groupNodes.get(group.label);
        if (node && node.offsetTop <= threshold) current = group.label;
        else break;
      }
      setActive(current);
    });
  }

  function measureTrack() {
    const rect = indexBar.getBoundingClientRect();
    const style = getComputedStyle(indexBar);
    const top = rect.top + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop);
    const bottom = rect.bottom - parseFloat(style.borderBottomWidth) - parseFloat(style.paddingBottom);
    const rootRect = root.getBoundingClientRect();
    track = { top, height: Math.max(bottom - top, 1), rootTop: rootRect.top };

    // Measured rather than derived from the rail width, which is now content-sized.
    // Clears the scroll track too, so the bubble only ever floats over the list.
    //
    // clientLeft and clientWidth bound the viewport's padding box whichever way the
    // document runs — in RTL the rail and the scrollbar both move to the left, and
    // clientLeft absorbs the scrollbar there. The result is an inline-end offset, so
    // the bubble lands beside the rail in both directions without a branch.
    const viewportRect = viewport.getBoundingClientRect();
    const innerStart = viewportRect.left + viewport.clientLeft;
    const rtl = getComputedStyle(root).direction === 'rtl';
    const gap = rtl ? innerStart - rootRect.left : rootRect.right - (innerStart + viewport.clientWidth);
    bubbleInset = Math.max(gap + 8, 8);
  }

  function selectAt(clientY: number) {
    if (letters.length === 0) return;
    const offset = Math.min(Math.max(clientY - track.top, 0), track.height);
    const index = Math.min(Math.floor((offset / track.height) * letters.length), letters.length - 1);
    bubbleTop = track.top + offset - track.rootTop;
    bubbleIndex = index;
    void goTo(letters[index], 'auto');
  }

  function pointerDown(event: PointerEvent) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragging = true;
    indexBar.setPointerCapture(event.pointerId);
    measureTrack();
    selectAt(event.clientY);
  }

  function pointerMove(event: PointerEvent) {
    if (dragging) selectAt(event.clientY);
  }

  function pointerEnd(event: PointerEvent) {
    dragging = false;
    bubbleIndex = -1;
    if (indexBar.hasPointerCapture(event.pointerId)) indexBar.releasePointerCapture(event.pointerId);
    if (active) announcement = jumpAnnouncement(active);
  }

  function keydown(event: KeyboardEvent, index: number) {
    let next = index;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = Math.min(index + 1, letters.length - 1);
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = Math.max(index - 1, 0);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = letters.length - 1;
    else return;
    event.preventDefault();
    void goTo(letters[next]);
    // Scoped to direct children: a `letter` snippet may render its own nested elements.
    indexBar.querySelectorAll<HTMLButtonElement>(':scope > button')[next]?.focus();
  }
</script>

<div {...rest} class={['fast-group-scroll', className]} bind:this={root} style:--fast-group-scroll-height={height}>
  <!-- With nothing to choose from, the listbox role is dropped: it would be an empty
       listbox, and the `empty` snippet is not an option element. -->
  <div
    class="viewport"
    class:no-scrollbar={!showScrollbar}
    bind:this={viewport}
    onscroll={updateActiveFromScroll}
    onwheel={releasePinOnInput}
    ontouchstart={releasePinOnInput}
    role={selecting && filled.length > 0 ? 'listbox' : undefined}
    aria-multiselectable={selectionMode === 'multiple' ? true : undefined}
    aria-label={selecting && filled.length > 0 ? listLabel : undefined}
    data-testid="viewport"
  >
    {#each filled as group, index (group.label)}
      <section
        class="group"
        use:registerGroup={group.label}
        role={selecting ? 'group' : undefined}
        aria-labelledby={`${uid}-group-${index}`}
      >
        <svelte:element this={headingTag} id={`${uid}-group-${index}`} class="heading">
          {#if headingSnippet}{@render headingSnippet({ label: group.label, items: group.items, index })}{:else}{group.label}{/if}
        </svelte:element>
        <div class="items">
          {#each group.items as entry (getKey(entry))}
            {@const key = getKey(entry)}
            {@const flatIndex = optionIndex.get(key) ?? 0}
            {@const isSelected = selectedKeys.has(key)}
            {@const rowDisabled = isDisabled(entry)}
            {#if selecting}
              <div
                class="row"
                class:selectable={!rowDisabled}
                data-option={flatIndex}
                role="option"
                tabindex={flatIndex === optionTabStop ? 0 : -1}
                aria-selected={isSelected}
                aria-disabled={rowDisabled ? 'true' : undefined}
                onclick={(event) => activate(entry, event)}
                onkeydown={(event) => optionKeydown(event, flatIndex)}
                onfocus={() => (optionFocus = flatIndex)}
              >{@render item(entry, { selected: isSelected, disabled: rowDisabled, index: flatIndex })}</div>
            {:else if clickable}
              <div
                class="row"
                class:selectable={!rowDisabled}
                role="button"
                tabindex={rowDisabled ? -1 : 0}
                aria-disabled={rowDisabled ? 'true' : undefined}
                onclick={(event) => activate(entry, event)}
                onkeydown={(event) => clickableKeydown(event, entry)}
              >{@render item(entry, { selected: false, disabled: rowDisabled, index: flatIndex })}</div>
            {:else}
              <div class="row" aria-disabled={rowDisabled ? 'true' : undefined}>
                {@render item(entry, { selected: false, disabled: rowDisabled, index: flatIndex })}
              </div>
            {/if}
          {/each}
        </div>
      </section>
    {/each}

    {#if filled.length === 0 && emptySnippet}
      <div class="empty">{@render emptySnippet()}</div>
    {/if}
  </div>

  <nav
    class="index-bar"
    class:dragging
    class:custom-letter={Boolean(letterSnippet)}
    bind:this={indexBar}
    aria-label={indexLabel}
    onpointerdown={pointerDown}
    onpointermove={pointerMove}
    onpointerup={pointerEnd}
    onpointercancel={pointerEnd}
  >
    {#each letters as label, index (label)}
      {@const letterDisabled = groups[index].inactive}
      <button
        type="button"
        class:active={label === active}
        class:disabled={letterDisabled}
        tabindex={label === tabStop ? 0 : -1}
        aria-label={jumpLabel(label)}
        aria-current={label === active ? 'location' : undefined}
        aria-disabled={letterDisabled ? 'true' : undefined}
        onclick={() => goTo(label)}
        onkeydown={(event) => keydown(event, index)}
      >{#if letterSnippet}{@render letterSnippet({ label, active: label === active, index, labelled: showsLabel(label, index), disabled: letterDisabled })}{:else if showsLabel(label, index)}<span class="label">{label}</span>{:else}<span class="tick" aria-hidden="true"></span>{/if}</button>
    {/each}
  </nav>

  {#if dragging && showBubble}
    <!-- `top` is a variable, not a property: the CSS clamps it so the bubble stays inside
         the component at either end of the rail, where the root would otherwise clip it. -->
    <div
      class="bubble"
      class:inactive={bubbleGroup?.inactive}
      style:--fast-group-scroll-bubble-top={`${bubbleTop}px`}
      style:inset-inline-end={`${bubbleInset}px`}
      aria-hidden="true"
    >{#if bubbleSnippet}{@render bubbleSnippet({ label: bubbleGroup?.label ?? active, disabled: bubbleGroup?.inactive ?? false })}{:else}{bubbleGroup?.label ?? active}{/if}</div>
  {/if}

  <!-- Kept in the DOM at all times; a live region added alongside its text does not announce. -->
  <div class="announcement" role="status" aria-live="polite">{announcement}</div>
</div>

<style>
  /* Themeable knobs are read with var(…, fallback) rather than declared here, so a
     consumer can set them on any ancestor without the component's own value winning. */
  /* The rail is a layout column, not an overlay, so it never covers the scrollbar. */
  .fast-group-scroll { position: relative; display: flex; height: var(--fast-group-scroll-height); overflow: hidden; border: 1px solid hsl(var(--border, 240 5.9% 90%)); border-radius: calc(var(--radius, .5rem) + .125rem); background: hsl(var(--background, 0 0% 100%)); color: hsl(var(--foreground, 240 10% 3.9%)); }
  /* Positioned so groups resolve their offsetTop against the scroll container. z-index
     seals the list into its own stacking context, so nothing inside it — the sticky
     heading above all — can compete with the rail and the bubble. Safari paints a
     backdrop-filtered heading over them without it. */
  .viewport { position: relative; z-index: 0; flex: 1 1 auto; min-width: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
  .viewport.no-scrollbar { scrollbar-width: none; }
  .viewport.no-scrollbar::-webkit-scrollbar { display: none; }
  .group { position: relative; }
  /* `position` and `backdrop-filter` are knobs too: static headings scroll away with their
     group, and `none` drops the blur for a flat opaque bar. */
  .heading { position: var(--fast-group-scroll-heading-position, sticky); z-index: 1; top: 0; margin: 0; padding: var(--fast-group-scroll-heading-padding, .5rem 1rem); border-bottom: 1px solid hsl(var(--border, 240 5.9% 90%)); background: var(--fast-group-scroll-heading-background, hsl(var(--muted, 240 4.8% 95.9%) / .92)); color: var(--fast-group-scroll-heading-color, inherit); font-size: var(--fast-group-scroll-heading-font-size, .75rem); font-weight: 700; backdrop-filter: var(--fast-group-scroll-heading-backdrop-filter, blur(8px)); }
  /* The inset lives on the row, not on .items, so a row's background and focus ring span
     the full width like the headings do rather than floating inside a margin. */
  .row { position: relative; padding-block: var(--fast-group-scroll-row-padding-block, .75rem); padding-inline: var(--fast-group-scroll-row-padding-inline, 1rem); font-size: var(--fast-group-scroll-row-font-size, .875rem); }
  /* Drawn as a pseudo-element rather than a border, so it can be inset independently of
     the row box — 0 aligns it with the heading rule, 1rem gives an iOS-style inset. */
  .row::after { content: ''; position: absolute; inset-inline: var(--fast-group-scroll-row-separator-inset, 0); bottom: 0; border-bottom: 1px solid var(--fast-group-scroll-row-border-color, hsl(var(--border, 240 5.9% 90%))); }
  .row:last-child::after { content: none; }
  .row.selectable { cursor: pointer; }
  .row.selectable:hover { background: var(--fast-group-scroll-row-hover-background, hsl(var(--muted, 240 4.8% 95.9%) / .6)); }
  .row[aria-selected='true'] { background: var(--fast-group-scroll-row-selected-background, hsl(var(--accent, 240 4.8% 95.9%))); }
  .row[aria-disabled='true'] { cursor: not-allowed; opacity: var(--fast-group-scroll-disabled-opacity, .45); }
  .row:focus-visible { outline: none; box-shadow: inset 0 0 0 2px hsl(var(--ring, 240 5% 64.9%)); }
  /* Only a container: the snippet owns its own look, this just centres it in the list. */
  .empty { display: grid; min-height: 100%; place-items: center; padding: var(--fast-group-scroll-empty-padding, 2rem 1rem); color: var(--fast-group-scroll-empty-color, hsl(var(--muted-foreground, 240 3.8% 46.1%))); font-size: var(--fast-group-scroll-row-font-size, .875rem); text-align: center; }
  /* Bare at rest. No hover tint: it sat behind the active letter and washed it out. */
  /* Auto-grows to fit multi-character labels; --fast-group-scroll-rail-width is the floor,
     --fast-group-scroll-rail-max-width the ceiling before labels start to ellipsize. */
  .index-bar { position: relative; z-index: 3; display: flex; width: auto; min-width: var(--fast-group-scroll-rail-width, 1.75rem); max-width: var(--fast-group-scroll-rail-max-width, 40%); flex: 0 0 auto; flex-direction: column; margin-block: .5rem; margin-inline: var(--fast-group-scroll-rail-gap, .25rem); padding-block: calc(var(--fast-group-scroll-active-size, 1.15rem) / 2); border-radius: var(--fast-group-scroll-rail-radius, 9999px); background: transparent; transition: background-color .16s ease; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
  /* A finger is not a cursor: the rail keeps its slim look on a mouse and widens to a
     comfortable target where the pointer is coarse. */
  @media (pointer: coarse) { .index-bar { min-width: var(--fast-group-scroll-rail-touch-width, 2.5rem); } }
  .index-bar.dragging { background: var(--fast-group-scroll-drag-background, hsl(var(--muted, 240 4.8% 95.9%))); }
  /* min-height:0 overrides the flex-item `auto` minimum, which would otherwise floor each
     row at its glyph height and overflow the rail. Labels are thinned instead of clipped. */
  button { position: relative; display: grid; min-height: 0; flex: 1 1 0; place-items: center; padding: 0; border: 0; outline: none; background: transparent; color: var(--fast-group-scroll-letter-color, hsl(var(--muted-foreground, 240 3.8% 46.1%))); font: inherit; font-size: clamp(.5rem, 1.4vh, .7rem); font-weight: 650; cursor: pointer; transition: color .16s ease; }
  button:hover { color: var(--fast-group-scroll-letter-hover-color, hsl(var(--foreground, 240 10% 3.9%))); }
  /* Greyed, but still reachable: a filtered-away group must stay in the alphabet. */
  button.disabled { opacity: var(--fast-group-scroll-disabled-opacity, .45); }
  button.disabled:not(.active) { cursor: default; }
  /* Raised above its siblings: the marker can be taller and wider than its own row, and
     later buttons would otherwise paint over it. */
  button.active { z-index: 1; color: var(--fast-group-scroll-active-color, hsl(var(--primary-foreground, 0 0% 98%))); font-weight: 700; }
  .label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  /* Every label reserves the marker's horizontal metrics, so the rail keeps a constant
     width as the selection moves. Only the active one is actually painted. */
  .index-bar:not(.custom-letter) .label { display: grid; box-sizing: border-box; min-width: var(--fast-group-scroll-active-size, 1.15rem); place-items: center; padding-inline: .3rem; }
  /* The marker hugs its own text, so it is a circle for a letter and a pill for a word. */
  .index-bar:not(.custom-letter) button.active .label { min-height: var(--fast-group-scroll-active-size, 1.15rem); border: var(--fast-group-scroll-active-border, 0 solid transparent); border-radius: var(--fast-group-scroll-active-radius, 9999px); background: var(--fast-group-scroll-active-background, hsl(var(--primary, 240 5.9% 10%))); }
  button:focus-visible { border-radius: .25rem; box-shadow: 0 0 0 2px hsl(var(--ring, 240 5% 64.9%)); }
  /* Stands in for a letter whose label was thinned out; the row is still fully interactive. */
  .tick { width: 3px; height: 3px; border-radius: 9999px; background: currentColor; opacity: .55; }
  /* Cleared past the rail and the scroll track, so it floats over the list only. */
  /* Clamped to half its own height at either end: the rail runs closer to the edges than
     that, and the component clips what hangs over. */
  .bubble { position: absolute; z-index: 4; top: clamp(calc(var(--fast-group-scroll-bubble-size, 3.5rem) / 2), var(--fast-group-scroll-bubble-top, 50%), calc(100% - var(--fast-group-scroll-bubble-size, 3.5rem) / 2)); inset-inline-end: calc(var(--fast-group-scroll-rail-width, 1.75rem) + var(--fast-group-scroll-rail-gap, .25rem) + 1.25rem); display: grid; width: auto; min-width: var(--fast-group-scroll-bubble-size, 3.5rem); max-width: 60%; height: var(--fast-group-scroll-bubble-size, 3.5rem); place-items: center; padding-inline: .85rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; translate: 0 -50%; border-radius: var(--fast-group-scroll-bubble-radius, 1rem); background: var(--fast-group-scroll-bubble-background, hsl(var(--primary, 240 5.9% 10%))); color: var(--fast-group-scroll-bubble-color, hsl(var(--primary-foreground, 0 0% 98%))); box-shadow: 0 8px 24px hsl(240 10% 3.9% / .2); font-size: var(--fast-group-scroll-bubble-font-size, 1.5rem); font-weight: 700; pointer-events: none; }
  /* The pointer is on a group with nothing to show, so the list stayed put. */
  .bubble.inactive { opacity: var(--fast-group-scroll-disabled-opacity, .45); }
  .announcement { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) { .index-bar, button { transition: none; } }
</style>
