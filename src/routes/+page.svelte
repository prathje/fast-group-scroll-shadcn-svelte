<script lang="ts">
  import FastGroupScroll from '$lib/fast-group-scroll/fast-group-scroll.svelte';
  import CodeBlock from './CodeBlock.svelte';
  import Example from './Example.svelte';

  const repo = 'https://github.com/prathje/fast-group-scroll-shadcn-svelte';

  const contacts = [
    'Ada Lovelace', 'Alan Turing', 'Ángela Ruiz Robles', 'Barbara Liskov',
    'Donald Knuth', 'Edsger Dijkstra', 'Frances Allen', 'Grace Hopper',
    'Hedy Lamarr', 'James Gosling', 'Ken Thompson', 'Linus Torvalds',
    'Margaret Hamilton', 'Øystein Ore', 'Radia Perlman', 'Tim Berners-Lee',
    'Yukihiro Matsumoto', '3Com Founders'
  ].map((name, id) => ({ id, name }));

  const getKey = (contact: { id: number }) => contact.id;
  const getLabel = (contact: { name: string }) => contact.name;

  // Ø is a letter in its own right, so it only merges into O because this says so.
  const merged = { groupMap: { Ø: 'O' } };

  const staff = [
    { id: 1, name: 'Ada Lovelace', team: 'Research' },
    { id: 2, name: 'Grace Hopper', team: 'Research' },
    { id: 3, name: 'Hedy Lamarr', team: 'Design' },
    { id: 4, name: 'Ken Thompson', team: 'Platform' },
    { id: 5, name: 'Radia Perlman', team: 'Platform' },
    { id: 6, name: 'Tim Berners-Lee', team: 'Design' }
  ];

  // The search box is the page's own; the component only takes the predicate.
  let query = $state('');
  const matches = (contact: { name: string }) =>
    contact.name.toLowerCase().includes(query.trim().toLowerCase());

  // The bubble example filters too, so there are empty groups to drag across.
  let bubbleQuery = $state('a');
  const bubbleMatches = (contact: { name: string }) =>
    contact.name.toLowerCase().includes(bubbleQuery.trim().toLowerCase());

  let picked = $state<(string | number)[]>([]);
  let single = $state<(string | number)[]>([2]);
  let lastClicked = $state('nothing yet');

  // A couple of entries that exist but cannot be chosen.
  const unavailable = (contact: { id: number }) => contact.id === 1 || contact.id === 6;

  // Enough groups that the rail runs out of room and starts thinning labels.
  const crowded = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ΑΒΓΔΕΖΗΘАБВГДЕЖЗ').map((ch, id) => ({
    id,
    name: ch + 'ample entry'
  }));

  // Arabic sorts and groups by the same rules; only the direction changes.
  const arabicContacts = [
    'أحمد منصور', 'بدر الدين', 'تامر حسني', 'ثريا الحاج', 'جميلة بوحيرد',
    'حسن فتحي', 'خديجة بنت خويلد', 'دينا الشربيني', 'رشيد ياسين', 'زها حديد',
    'سميرة توفيق', 'عمر الشريف', 'فيروز الرحباني', 'ليلى مراد', 'نجيب محفوظ'
  ].map((name, id) => ({ id, name }));

  const installCommand =
    'npx shadcn-svelte@latest add https://prathje.github.io/fast-group-scroll-shadcn-svelte/r/fast-group-scroll.json';

  const basicUsage = `<script lang="ts">
  import FastGroupScroll from '$lib/components/ui/fast-group-scroll/fast-group-scroll.svelte';

  const contacts = [
    { id: 1, name: 'Ada Lovelace' },
    { id: 2, name: 'Grace Hopper' }
  ];
<\/script>

<FastGroupScroll
  items={contacts}
  getKey={(contact) => contact.id}
  getLabel={(contact) => contact.name}
>
  {#snippet item(contact)}
    <span>{contact.name}</span>
  {/snippet}
</FastGroupScroll>`;

  // Written out rather than extracted from this file, so each one reads as the smallest
  // thing you would actually paste into a project.
  const sources = {
    basic: `<FastGroupScroll {items} {getKey} {getLabel} height="22rem">
  {#snippet item(contact)}
    <div class="contact">
      <span class="avatar">AL</span>
      <span>{contact.name}</span>
    </div>
  {/snippet}
</FastGroupScroll>`,

    ringed: `<div
  style="
    --fast-group-scroll-active-background: transparent;
    --fast-group-scroll-active-border: 1.5px solid hsl(258 90% 55%);
    --fast-group-scroll-active-color: hsl(258 90% 45%);
    --fast-group-scroll-active-size: 1.25rem;
  "
>
  <FastGroupScroll {items} {getKey} {getLabel}>…</FastGroupScroll>
</div>`,

    squared: `<div
  style="
    --fast-group-scroll-active-background: hsl(258 90% 55%);
    --fast-group-scroll-active-radius: .3rem;
    --fast-group-scroll-rail-radius: .5rem;
    --fast-group-scroll-bubble-radius: .5rem;
  "
>
  <FastGroupScroll {items} {getKey} {getLabel}>…</FastGroupScroll>
</div>`,

    scrollbar: `<FastGroupScroll {items} {getKey} {getLabel} showScrollbar={false}>
  {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
</FastGroupScroll>`,

    letter: `<FastGroupScroll {items} {getKey} {getLabel}>
  {#snippet letter({ label, active, labelled })}
    <span class="pip" class:on={active}>{label}</span>
  {/snippet}
  {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
</FastGroupScroll>`,

    team: `<FastGroupScroll
  items={staff}
  {getKey}
  {getLabel}
  grouping={{
    getGroup: (person) => person.team,
    groupOrder: ['Research', 'Platform']
  }}
>
  {#snippet item(person)}<span>{person.name}</span>{/snippet}
</FastGroupScroll>`,

    heading: `<FastGroupScroll {items} {getKey} {getLabel}>
  {#snippet heading({ label, items })}
    <span class="head">
      <span>{label}</span>
      <span class="count">{items.length}</span>
    </span>
  {/snippet}
  {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
</FastGroupScroll>`,

    bubble: `<FastGroupScroll {items} {getKey} {getLabel} headingLevel={4}>
  {#snippet bubble({ label, disabled })}
    <span class="bubble-text" class:empty={disabled}>
      {label}{disabled ? ' — empty' : ''}
    </span>
  {/snippet}
  {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
</FastGroupScroll>`,

    rows: `<div style="--fast-group-scroll-row-separator-inset: 3.6rem 0;">
  <FastGroupScroll {items} {getKey} {getLabel}>
    {#snippet item(contact)}
      <div class="row-card">
        <span class="avatar">AL</span>
        <span class="stack">
          <strong>{contact.name}</strong>
          <small>@handle</small>
        </span>
      </div>
    {/snippet}
  </FastGroupScroll>
</div>`,

    search: `<script>
  let query = $state('');
  const matches = (contact) =>
    contact.name.toLowerCase().includes(query.trim().toLowerCase());
<\/script>

<input type="search" bind:value={query} />

<FastGroupScroll {items} {getKey} {getLabel} filter={matches}>
  {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
  {#snippet empty()}No one matches “{query}”.{/snippet}
</FastGroupScroll>`,

    single: `<script>
  let chosen = $state([]);
<\/script>

<FastGroupScroll
  {items}
  {getKey}
  {getLabel}
  selectionMode="single"
  bind:selected={chosen}
>
  {#snippet item(contact, { selected })}
    <span class:on={selected}>{contact.name}</span>
  {/snippet}
</FastGroupScroll>`,

    multi: `<FastGroupScroll
  {items}
  {getKey}
  {getLabel}
  selectionMode="multiple"
  disabled={(contact) => contact.id === 1}
  bind:selected={picked}
  onSelectionChange={(keys, items) => console.log(keys, items)}
>
  {#snippet item(contact, { selected, disabled })}
    <span>{contact.name}{disabled ? ' (unavailable)' : ''}</span>
  {/snippet}
</FastGroupScroll>`,

    click: `<FastGroupScroll
  {items}
  {getKey}
  {getLabel}
  onItemClick={(contact, event) => open(contact)}
>
  {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
</FastGroupScroll>`,

    crowded: `<FastGroupScroll
  items={manyGroups}
  {getKey}
  {getLabel}
  grouping={{ groupDigits: false }}
>
  {#snippet item(entry)}<span>{entry.name}</span>{/snippet}
</FastGroupScroll>`,

    rtl: `<!-- dir is not a prop; it falls through to the root like any other attribute. -->
<FastGroupScroll
  dir="rtl"
  items={contacts}
  {getKey}
  {getLabel}
  locale="ar"
  indexLabel="فهرس المجموعات"
  jumpLabel={(label) => \`انتقل إلى \${label}\`}
  jumpAnnouncement={(label) => \`مجموعة \${label}\`}
>
  {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
</FastGroupScroll>`
  };

  const props = [
    ['items', 'T[]', 'required', 'Items to sort and group.'],
    ['getKey', '(item: T) => string | number', 'required', 'Stable keyed-each identity.'],
    ['getLabel', '(item: T) => string', 'required', 'Text used for sorting and grouping.'],
    ['item', 'Snippet<[T, ItemContext]>', 'required', 'Row renderer, given { selected, disabled, index }.'],
    ['heading', 'Snippet<[HeadingContext<T>]>', '—', 'Group heading renderer, given { label, items, index }.'],
    ['letter', 'Snippet<[LetterContext]>', '—', 'Replaces the default index marker.'],
    ['empty', 'Snippet', '—', 'Shown in place of the list when the filter matches nothing.'],
    ['bubble', 'Snippet<[BubbleContext]>', '—', 'Replaces the label that follows a drag, given { label, disabled }.'],
    ['headingLevel', '2 | 3 | 4 | 5 | 6', '2', 'Heading element for each group.'],
    ['showBubble', 'boolean', 'true', 'Show the label that follows a drag down the rail.'],
    ['locale', 'string | string[]', 'browser', 'Passed to Intl.Collator and case conversion.'],
    ['grouping', 'GroupOptions<T>', '{}', 'Bucketing and group order.'],
    ['height', 'string', '32rem', 'Component height.'],
    ['showScrollbar', 'boolean', 'true', 'Hides the native bar without disabling scrolling.'],
    ['filter', '(item: T) => boolean', '—', 'Hides non-matching items; the rail keeps its groups.'],
    ['disabled', '(item: T) => boolean', '—', 'Renders an item greyed and unselectable.'],
    ['selectionMode', "'none' | 'single' | 'multiple'", 'none', 'Turns the list into a listbox.'],
    ['selected', 'FastGroupScrollItemKey[]', '[]', 'Bindable selected keys, an array in both modes.'],
    ['onSelectionChange', '(keys, items) => void', '—', 'Fired after a selection change.'],
    ['onItemClick', '(item, event) => void', '—', 'Makes rows activatable; click, Enter and Space.'],
    ['onActiveChange', '(label: string) => void', '—', 'Called when the active group changes.'],
    ['scrollBehavior', 'ScrollBehavior', 'auto', 'Downgraded to auto under prefers-reduced-motion.'],
    ['indexLabel', 'string', 'Group index', 'Accessible name for the index rail.'],
    ['listLabel', 'string', 'Grouped list', 'Accessible name for the list, when it is a listbox.'],
    ['jumpLabel', '(label) => string', 'Jump to {label}', 'Accessible name for one rail button.'],
    ['jumpAnnouncement', '(label) => string', 'Group {label}', 'What the live region says after a jump.'],
    ['class', 'string', 'empty', 'Additional root class. Other attributes land on the root too.']
  ];

  const groupingOptions = [
    ['foldDiacritics', 'true', 'When false, ábel gets its own Á group.'],
    ['groupDigits', 'true', 'When false, digits get one group each.'],
    ['otherLabel', '#', 'Label of the catch-all group, always sorted last.'],
    ['groupMap', '—', 'Remaps computed labels, as a record or a function.'],
    ['getGroup', '—', 'Replaces the first-letter rule outright.'],
    ['groupOrder', '—', 'These groups lead; the rest follow in locale order.']
  ];

  const variables = [
    ['--fast-group-scroll-rail-width', '1.75rem', 'Minimum rail width; grows to fit longer labels.'],
    ['--fast-group-scroll-rail-touch-width', '2.5rem', 'Minimum rail width where the pointer is coarse.'],
    ['--fast-group-scroll-rail-max-width', '40%', 'Width at which labels start to ellipsize.'],
    ['--fast-group-scroll-rail-gap', '.25rem', 'Gap either side of the rail.'],
    ['--fast-group-scroll-rail-radius', '9999px', "Shape of the rail's drag tint."],
    ['--fast-group-scroll-drag-background', '--muted', 'Rail tint while dragging.'],
    ['--fast-group-scroll-letter-color', '--muted-foreground', 'Inactive letters.'],
    ['--fast-group-scroll-letter-hover-color', '--foreground', 'Hovered letter.'],
    ['--fast-group-scroll-active-background', '--primary', 'Fill of the active marker.'],
    ['--fast-group-scroll-active-color', '--primary-foreground', "Active letter's text."],
    ['--fast-group-scroll-active-border', '0 solid transparent', 'Border shorthand for the marker.'],
    ['--fast-group-scroll-active-size', '1.15rem', 'Minimum marker size; grows around longer labels.'],
    ['--fast-group-scroll-active-radius', '9999px', 'Marker shape.'],
    ['--fast-group-scroll-bubble-size', '3.5rem', 'Minimum size of the drag bubble.'],
    ['--fast-group-scroll-bubble-radius', '1rem', 'Drag bubble shape.'],
    ['--fast-group-scroll-bubble-background', '--primary', 'Drag bubble fill.'],
    ['--fast-group-scroll-bubble-color', '--primary-foreground', 'Drag bubble text.'],
    ['--fast-group-scroll-bubble-font-size', '1.5rem', 'Drag bubble text size.'],
    ['--fast-group-scroll-heading-background', '--muted', 'Sticky group heading fill.'],
    ['--fast-group-scroll-heading-position', 'sticky', 'Set to static for headings that scroll away.'],
    ['--fast-group-scroll-heading-backdrop-filter', 'blur(8px)', 'Set to none for a flat heading bar.'],
    ['--fast-group-scroll-heading-color', 'inherited', 'Group heading text.'],
    ['--fast-group-scroll-heading-padding', '.5rem 1rem', 'Group heading padding.'],
    ['--fast-group-scroll-heading-font-size', '.75rem', 'Group heading text size.'],
    ['--fast-group-scroll-row-padding-block', '.75rem', 'Row height.'],
    ['--fast-group-scroll-row-padding-inline', '1rem', 'Row inset.'],
    ['--fast-group-scroll-row-font-size', '.875rem', 'Row text size.'],
    ['--fast-group-scroll-row-border-color', '--border', 'Row separator colour.'],
    ['--fast-group-scroll-row-separator-inset', '0', 'Separator inset, passed to inset-inline.'],
    ['--fast-group-scroll-row-hover-background', '--muted', 'Hovered selectable row.'],
    ['--fast-group-scroll-row-selected-background', '--accent', 'Selected row.'],
    ['--fast-group-scroll-disabled-opacity', '.45', 'Disabled rows and greyed letters.']
  ];
</script>

<svelte:head>
  <title>Fast Group Scroll — grouped-list fast scrolling for Svelte 5</title>
  <meta
    name="description"
    content="An accessible A–Z fast scroller for Svelte 5 and SvelteKit, with drag navigation, configurable grouping, search and selection."
  />
</svelte:head>

<main>
  <header class="hero">
    <p class="eyebrow">shadcn-svelte component</p>
    <h1>Fast Group Scroll</h1>
    <p class="lede">
      An accessible A–Z fast scroller for Svelte 5. Tap, drag, or use the keyboard to move
      through a long grouped list — with configurable bucketing, search and selection.
    </p>

    <p class="links">
      <a class="primary" href={repo}>View on GitHub</a>
      <a href="#install">Install</a>
      <a href="#examples">Examples</a>
      <a href="#api">Props</a>
    </p>

    <p class="caution">
      <strong>Heads up:</strong> this component was vibe coded. It is tested and has been checked
      in a real browser, but it has not seen production use — read the source and use it with care.
    </p>
  </header>

  <section class="prose" id="install">
    <h2>Install</h2>
    <p>Add it to a shadcn-svelte project straight from this site's registry:</p>
    <CodeBlock code={installCommand} label="the install command" />
    <p class="note">
      Or copy the three files in <code>src/lib/fast-group-scroll/</code> into
      <code>$lib/components/ui/fast-group-scroll/</code>. There is nothing to install from npm, and
      no runtime dependency beyond Svelte 5 itself.
    </p>

    <h3>Basic usage</h3>
    <CodeBlock code={basicUsage} label="the basic usage example" />
  </section>

  <section id="examples">
    <h2>Examples</h2>

    <div class="grid">
      <Example title="Default" code={sources.basic}>
        {#snippet description()}
          Accents fold into the base letter, digits and symbols collect under <code>#</code>.
        {/snippet}
        <FastGroupScroll items={contacts} {getKey} {getLabel} grouping={merged} height="22rem">
          {#snippet item(contact)}
            <div class="contact">
              <span class="avatar">{contact.name.split(' ').map((part) => part[0]).join('')}</span>
              <span>{contact.name}</span>
            </div>
          {/snippet}
        </FastGroupScroll>
      </Example>

      <Example title="Ringed selection" code={sources.ringed}>
        {#snippet description()}
          An outline instead of a filled marker, through CSS variables alone.
        {/snippet}
        <div
          style="
            --fast-group-scroll-active-background: transparent;
            --fast-group-scroll-active-border: 1.5px solid hsl(258 90% 55%);
            --fast-group-scroll-active-color: hsl(258 90% 45%);
            --fast-group-scroll-active-size: 1.25rem;
          "
        >
          <FastGroupScroll items={contacts} {getKey} {getLabel} grouping={merged} height="22rem">
            {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
          </FastGroupScroll>
        </div>
      </Example>

      <Example title="Squared selection" code={sources.squared}>
        {#snippet description()}
          Same variables, different shape and colour. The rail and the drag bubble follow.
        {/snippet}
        <div
          style="
            --fast-group-scroll-active-background: hsl(258 90% 55%);
            --fast-group-scroll-active-radius: .3rem;
            --fast-group-scroll-active-size: 1.2rem;
            --fast-group-scroll-drag-background: hsl(258 90% 96%);
            --fast-group-scroll-rail-radius: .5rem;
            --fast-group-scroll-bubble-radius: .5rem;
            --fast-group-scroll-bubble-background: hsl(258 90% 55%);
          "
        >
          <FastGroupScroll items={contacts} {getKey} {getLabel} grouping={merged} height="22rem">
            {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
          </FastGroupScroll>
        </div>
      </Example>

      <Example title="No scrollbar" code={sources.scrollbar}>
        {#snippet description()}
          <code>showScrollbar={false}</code> hides the native bar; the list still scrolls.
        {/snippet}
        <FastGroupScroll
          items={contacts}
          {getKey}
          {getLabel}
          grouping={merged}
          showScrollbar={false}
          height="22rem"
        >
          {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
        </FastGroupScroll>
      </Example>

      <Example title="Custom letter" code={sources.letter}>
        {#snippet description()}
          A <code>letter</code> snippet takes over rendering entirely. Honour
          <code>labelled</code> so it degrades the way the default does when the rail runs short.
        {/snippet}
        <div
          style="
            --fast-group-scroll-rail-radius: .5rem;
            --fast-group-scroll-bubble-radius: .5rem;
            --fast-group-scroll-bubble-background: hsl(258 90% 55%);
            --fast-group-scroll-drag-background: hsl(258 90% 96%);
          "
        >
          <FastGroupScroll items={contacts} {getKey} {getLabel} grouping={merged} height="22rem">
            {#snippet letter({ label, active })}
              <span class="pip" class:on={active}>{label}</span>
            {/snippet}
            {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
          </FastGroupScroll>
        </div>
      </Example>

      <Example title="Grouped by team" code={sources.team}>
        {#snippet description()}
          <code>getGroup</code> buckets by any field; <code>groupOrder</code> fixes the order.
        {/snippet}
        <FastGroupScroll
          items={staff}
          {getKey}
          {getLabel}
          grouping={{ getGroup: (person) => person.team, groupOrder: ['Research', 'Platform'] }}
          height="22rem"
        >
          {#snippet item(person)}<span>{person.name}</span>{/snippet}
        </FastGroupScroll>
      </Example>

      <Example title="Custom heading" code={sources.heading}>
        {#snippet description()}
          A <code>heading</code> snippet gets the label and that group's items.
        {/snippet}
        <div
          style="
            --fast-group-scroll-heading-background: hsl(258 90% 97%);
            --fast-group-scroll-heading-color: hsl(258 60% 35%);
            --fast-group-scroll-heading-font-size: .8125rem;
            --fast-group-scroll-row-border-color: hsl(258 40% 93%);
          "
        >
          <FastGroupScroll items={contacts} {getKey} {getLabel} grouping={merged} height="22rem">
            {#snippet heading({ label, items })}
              <span class="head">
                <span>{label}</span>
                <span class="count">{items.length}</span>
              </span>
            {/snippet}
            {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
          </FastGroupScroll>
        </div>
      </Example>

      <Example title="Custom bubble" code={sources.bubble}>
        {#snippet description()}
          The <code>bubble</code> snippet takes over the label that follows your finger down
          the rail. It reports the group under the pointer, so it can say when one is empty.
          Filter the list first, then drag. <code>headingLevel={4}</code> puts the group
          headings under this card's own <code>h3</code>.
        {/snippet}
        <input class="search" type="search" placeholder="Filter names…" bind:value={bubbleQuery} />
        <FastGroupScroll
          items={contacts}
          {getKey}
          {getLabel}
          grouping={merged}
          filter={bubbleMatches}
          headingLevel={4}
          height="19rem"
        >
          {#snippet bubble({ label, disabled })}
            <span class="bubble-text" class:empty={disabled}>{label}{disabled ? ' — empty' : ''}</span>
          {/snippet}
          {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
          {#snippet empty()}No one matches “{bubbleQuery}”.{/snippet}
        </FastGroupScroll>
      </Example>

      <Example title="Custom rows" code={sources.rows}>
        {#snippet description()}
          The <code>item</code> snippet renders anything. Here the separator is inset past the
          avatars, while the row background still spans the full width.
        {/snippet}
        <div
          style="
            --fast-group-scroll-row-padding-block: .4rem;
            --fast-group-scroll-row-font-size: .8125rem;
            --fast-group-scroll-row-separator-inset: 3.6rem 0;
          "
        >
          <FastGroupScroll items={contacts} {getKey} {getLabel} grouping={merged} height="22rem">
            {#snippet item(contact)}
              <div class="row-card">
                <span class="avatar">{contact.name.split(' ').map((part) => part[0]).join('')}</span>
                <span class="stack">
                  <strong>{contact.name}</strong>
                  <small>@{contact.name.toLowerCase().replace(/[^a-z]/g, '')}</small>
                </span>
              </div>
            {/snippet}
          </FastGroupScroll>
        </div>
      </Example>

      <Example title="Search" code={sources.search}>
        {#snippet description()}
          Your search box, the component's <code>filter</code>. Emptied groups stay in the rail
          and grey out instead of the alphabet jumping around. Search for something absent
          to see the <code>empty</code> snippet.
        {/snippet}
        <input class="search" type="search" placeholder="Filter names…" bind:value={query} />
        <FastGroupScroll
          items={contacts}
          {getKey}
          {getLabel}
          grouping={merged}
          filter={matches}
          height="19rem"
        >
          {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
          {#snippet empty()}No one matches “{query}”.{/snippet}
        </FastGroupScroll>
      </Example>

      <Example title="Single select" code={sources.single}>
        {#snippet description()}
          One at a time; clicking the chosen row clears it.
          {single.length ? 'Selected 1.' : 'Nothing selected.'}
        {/snippet}
        <FastGroupScroll
          items={contacts}
          {getKey}
          {getLabel}
          grouping={merged}
          selectionMode="single"
          bind:selected={single}
          height="19rem"
        >
          {#snippet item(contact, { selected })}
            <span class="pick"><span class="dot" class:on={selected}></span>{contact.name}</span>
          {/snippet}
        </FastGroupScroll>
      </Example>

      <Example title="Multi select with disabled rows" code={sources.multi}>
        {#snippet description()}
          {picked.length} selected. Two entries are disabled, which greys their letters too.
        {/snippet}
        <FastGroupScroll
          items={contacts}
          {getKey}
          {getLabel}
          grouping={merged}
          selectionMode="multiple"
          disabled={unavailable}
          bind:selected={picked}
          height="19rem"
        >
          {#snippet item(contact, { selected, disabled })}
            <span class="pick">
              <span class="box" class:on={selected}>{selected ? '✓' : ''}</span>
              {contact.name}{disabled ? ' (unavailable)' : ''}
            </span>
          {/snippet}
        </FastGroupScroll>
      </Example>

      <Example title="Row clicks" code={sources.click}>
        {#snippet description()}
          <code>onItemClick</code> alone makes rows activatable with no selection. Last:
          <strong>{lastClicked}</strong>.
        {/snippet}
        <FastGroupScroll
          items={contacts}
          {getKey}
          {getLabel}
          grouping={merged}
          onItemClick={(contact) => (lastClicked = contact.name)}
          height="19rem"
        >
          {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
        </FastGroupScroll>
      </Example>

      <Example title="{crowded.length} groups" code={sources.crowded} wide>
        {#snippet description()}
          Too many to print, so every row stays draggable and clickable while the labels thin out
          to dots. The first, last and active labels always print, and nothing is ever clipped.
        {/snippet}
        <FastGroupScroll
          items={crowded}
          {getKey}
          {getLabel}
          grouping={{ groupDigits: false }}
          height="22rem"
        >
          {#snippet item(entry)}<span>{entry.name}</span>{/snippet}
        </FastGroupScroll>
      </Example>

      <Example title="Right to left" code={sources.rtl}>
        {#snippet description()}
          <code>dir="rtl"</code> puts the rail on the left and the drag bubble beside it,
          measured rather than mirrored. The generated strings are translatable too.
        {/snippet}
        <FastGroupScroll
          dir="rtl"
          items={arabicContacts}
          {getKey}
          {getLabel}
          locale="ar"
          indexLabel="فهرس المجموعات"
          jumpLabel={(label) => `انتقل إلى ${label}`}
          jumpAnnouncement={(label) => `مجموعة ${label}`}
          height="19rem"
        >
          {#snippet item(contact)}<span>{contact.name}</span>{/snippet}
        </FastGroupScroll>
      </Example>
    </div>
  </section>

  <section class="prose" id="api">
    <h2>Props</h2>
    <div class="table-scroll">
      <table>
        <thead>
          <tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
        </thead>
        <tbody>
          {#each props as [name, type, fallback, note] (name)}
            <tr>
              <td><code>{name}</code></td>
              <td><code class="muted">{type}</code></td>
              <td>{fallback}</td>
              <td>{note}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <h3>Grouping options</h3>
    <p class="note">
      Passed as <code>grouping</code>. By default an item lands in the group of its first letter,
      uppercased for the locale, with combining marks folded away — so <code>ábel</code> sits under
      <code>A</code>. Anything with no usable leading letter falls into <code>#</code>, which always
      sorts last.
    </p>
    <div class="table-scroll">
      <table>
        <thead>
          <tr><th>Option</th><th>Default</th><th>Description</th></tr>
        </thead>
        <tbody>
          {#each groupingOptions as [name, fallback, note] (name)}
            <tr>
              <td><code>{name}</code></td>
              <td><code class="muted">{fallback}</code></td>
              <td>{note}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>

  <section class="prose" id="styling">
    <h2>CSS variables</h2>
    <p class="note">
      Each one is read as <code>var(--name, fallback)</code> at its point of use, so you can set it
      on the component or on any ancestor. Defaults written as <code>--muted</code> refer to the
      shadcn-svelte theme variable of that name.
    </p>
    <div class="table-scroll">
      <table>
        <thead>
          <tr><th>Variable</th><th>Default</th><th>Description</th></tr>
        </thead>
        <tbody>
          {#each variables as [name, fallback, note] (name)}
            <tr>
              <td><code>{name}</code></td>
              <td><code class="muted">{fallback}</code></td>
              <td>{note}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>

  <section class="prose" id="limitations">
    <h2>Known limitations</h2>
    <ul>
      <li>
        Every row renders — there is no windowing. Fine for the few thousand rows a contact list
        reaches, but a much larger list will want virtualisation.
      </li>
      <li>
        The rail maps the whole alphabet onto its own height, so a very tall list on a very
        short rail moves in coarse jumps — that is the trade every fast scroller makes.
      </li>
      <li>Vibe coded, and not yet used in production.</li>
    </ul>
  </section>

  <footer>
    <p>MIT licensed. <a href={repo}>Source, issues and contributing guide on GitHub</a>.</p>
  </footer>
</main>

<style>
  :global(*) { box-sizing: border-box; }

  :global(body) {
    margin: 0;
    background: #f5f5f4;
    color: #18181b;
    font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  }

  main { width: min(100% - 3rem, 68rem); margin: 4rem auto; }

  .hero { margin-bottom: 3.5rem; }
  .eyebrow { margin: 0 0 .5rem; color: #7c3aed; font-size: .75rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
  h1 { margin: 0; font-size: clamp(2rem, 7vw, 3.5rem); letter-spacing: -.045em; }
  .lede { max-width: 44rem; color: #52525b; font-size: 1.05rem; line-height: 1.6; }

  .links { display: flex; flex-wrap: wrap; gap: .6rem; margin: 1.5rem 0 0; }
  .links a { border: 1px solid #d4d4d8; border-radius: .5rem; padding: .45rem .9rem; color: #3f3f46; font-size: .8125rem; font-weight: 600; text-decoration: none; }
  .links a:hover { border-color: #a1a1aa; background: #fff; }
  .links .primary { border-color: #18181b; background: #18181b; color: #fafafa; }
  .links .primary:hover { background: #3f3f46; }

  .caution {
    max-width: 44rem;
    margin: 1.75rem 0 0;
    border: 1px solid #fde68a;
    border-radius: .6rem;
    background: #fffbeb;
    padding: .7rem .9rem;
    color: #78350f;
    font-size: .8125rem;
    line-height: 1.55;
  }

  section { margin-bottom: 3.5rem; }
  h2 { margin: 0 0 .75rem; font-size: 1.35rem; letter-spacing: -.02em; }
  h3 { margin: 2rem 0 .75rem; font-size: 1rem; }

  .prose { max-width: 52rem; }
  .prose p { color: #52525b; font-size: .875rem; line-height: 1.6; }
  .prose .note { color: #71717a; font-size: .8125rem; }
  .prose ul { margin: 0; padding-left: 1.1rem; color: #52525b; font-size: .875rem; line-height: 1.7; }

  .grid { display: grid; gap: 1.5rem; grid-template-columns: repeat(auto-fit, minmax(19rem, 1fr)); }

  code { border-radius: .25rem; background: #e7e5e4; padding: .05rem .3rem; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .95em; }
  code.muted { background: transparent; padding: 0; color: #71717a; }

  .table-scroll { overflow-x: auto; border: 1px solid #e7e5e4; border-radius: .6rem; background: #fff; }
  table { width: 100%; border-collapse: collapse; font-size: .8125rem; }
  th, td { border-bottom: 1px solid #f4f4f5; padding: .5rem .75rem; text-align: left; vertical-align: top; }
  th { background: #fafafa; color: #52525b; font-size: .6875rem; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; }
  tbody tr:last-child td { border-bottom: none; }
  td:last-child { color: #52525b; }

  footer { border-top: 1px solid #e7e5e4; padding-top: 1.5rem; color: #71717a; font-size: .8125rem; }
  footer a { color: #7c3aed; }

  .contact { display: flex; align-items: center; gap: .75rem; }
  .avatar { display: grid; width: 2rem; height: 2rem; place-items: center; border-radius: 9999px; background: #ede9fe; color: #6d28d9; font-size: .65rem; font-weight: 700; }
  .pip { display: grid; width: 1.1rem; height: 1.1rem; place-items: center; border-radius: .3rem; background: transparent; color: #a1a1aa; font-size: .6rem; font-weight: 700; }
  .pip.on { background: #7c3aed; color: #fff; }
  .search { width: 100%; margin-bottom: .6rem; border: 1px solid #d4d4d8; border-radius: .5rem; padding: .45rem .7rem; font: inherit; font-size: .8125rem; }
  .search:focus-visible { outline: 2px solid #7c3aed; outline-offset: 1px; }
  .pick { display: flex; align-items: center; gap: .6rem; }
  .dot { display: inline-block; width: .7rem; height: .7rem; border: 1.5px solid #a1a1aa; border-radius: 9999px; }
  .dot.on { border-color: #7c3aed; background: #7c3aed; box-shadow: inset 0 0 0 2px #fff; }
  .box { display: grid; width: .85rem; height: .85rem; place-items: center; border: 1.5px solid #a1a1aa; border-radius: .25rem; color: #fff; font-size: .6rem; }
  .box.on { border-color: #7c3aed; background: #7c3aed; }
  .bubble-text { font-size: 1.1rem; font-weight: 700; }
  .bubble-text.empty { font-size: .8rem; font-weight: 600; }
  .head { display: flex; align-items: center; gap: .5rem; }
  .count { border-radius: 9999px; background: #ddd6fe; padding: .05rem .4rem; color: #5b21b6; font-size: .6875rem; }
  .row-card { display: flex; align-items: center; gap: .6rem; }
  .stack { display: flex; flex-direction: column; line-height: 1.25; }
  .stack small { color: #a1a1aa; font-size: .6875rem; }
</style>
