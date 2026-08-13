<script lang="ts">
  import AlphabetIndex from './alphabet-index.svelte';
  import type { AlphabetIndexProps } from './types.js';

  type Entry = { id: number; name: string };

  let {
    grouping,
    showScrollbar,
    filter,
    disabled,
    selectionMode,
    selected = $bindable([]),
    onSelectionChange,
    onItemClick
  }: Pick<
    AlphabetIndexProps<Entry>,
    | 'grouping'
    | 'showScrollbar'
    | 'filter'
    | 'disabled'
    | 'selectionMode'
    | 'selected'
    | 'onSelectionChange'
    | 'onItemClick'
  > = $props();

  const items: Entry[] = [
    { id: 1, name: 'Ada' },
    { id: 2, name: 'Grace' },
    { id: 3, name: 'Linus' }
  ];
</script>

<AlphabetIndex
  {items}
  {grouping}
  {showScrollbar}
  {filter}
  {disabled}
  {selectionMode}
  {onSelectionChange}
  {onItemClick}
  bind:selected
  getKey={(entry) => entry.id}
  getLabel={(entry) => entry.name}
>
  {#snippet item(entry, { selected: isSelected })}
    <span>{entry.name}{isSelected ? ' ✓' : ''}</span>
  {/snippet}
</AlphabetIndex>
