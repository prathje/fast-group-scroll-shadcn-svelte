<script lang="ts">
  import FastGroupScroll from './fast-group-scroll.svelte';
  import type { FastGroupScrollProps } from './types.js';

  type Entry = { id: number; name: string };

  let {
    grouping,
    showScrollbar,
    filter,
    disabled,
    selectionMode,
    selected = $bindable([]),
    onSelectionChange,
    onItemClick,
    withEmpty = false,
    ...rest
  }: Pick<
    FastGroupScrollProps<Entry>,
    | 'grouping'
    | 'showScrollbar'
    | 'filter'
    | 'disabled'
    | 'selectionMode'
    | 'selected'
    | 'onSelectionChange'
    | 'onItemClick'
    | 'listLabel'
    | 'id'
  > & { withEmpty?: boolean } = $props();

  const items: Entry[] = [
    { id: 1, name: 'Ada' },
    { id: 2, name: 'Grace' },
    { id: 3, name: 'Linus' }
  ];
</script>

<FastGroupScroll
  {...rest}
  {items}
  {grouping}
  {showScrollbar}
  {filter}
  {disabled}
  {selectionMode}
  {onSelectionChange}
  {onItemClick}
  bind:selected
  empty={withEmpty ? nobody : undefined}
  getKey={(entry) => entry.id}
  getLabel={(entry) => entry.name}
>
  {#snippet item(entry, { selected: isSelected })}
    <span>{entry.name}{isSelected ? ' ✓' : ''}</span>
  {/snippet}
</FastGroupScroll>

{#snippet nobody()}
  <p>Nobody here</p>
{/snippet}
