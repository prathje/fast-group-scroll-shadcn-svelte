<script lang="ts">
  import type { Snippet } from 'svelte';
  import CodeBlock from './CodeBlock.svelte';

  let {
    title,
    code,
    wide = false,
    description,
    children
  }: {
    title: string;
    code: string;
    wide?: boolean;
    description: Snippet;
    children: Snippet;
  } = $props();
</script>

<section class="example" class:wide>
  <h3>{title}</h3>
  <p class="description">{@render description()}</p>

  {@render children()}

  <details>
    <summary>Show the code</summary>
    <CodeBlock {code} label={`the code for ${title}`} />
  </details>
</section>

<style>
  .example {
    display: flex;
    flex-direction: column;
    border: 1px solid #e7e5e4;
    border-radius: .9rem;
    background: #fff;
    padding: 1.15rem;
    box-shadow: 0 1px 2px rgb(0 0 0 / .04);
  }

  .wide { grid-column: 1 / -1; }

  h3 {
    margin: 0 0 .25rem;
    font-size: 1rem;
    letter-spacing: -.01em;
  }

  .description {
    margin: 0 0 .9rem;
    color: #71717a;
    font-size: .8125rem;
    line-height: 1.5;
  }

  details { margin-top: .9rem; }

  summary {
    width: fit-content;
    border-radius: .3rem;
    color: #7c3aed;
    font-size: .75rem;
    font-weight: 600;
    cursor: pointer;
  }

  summary:focus-visible { outline: 2px solid #7c3aed; outline-offset: 2px; }

  details[open] summary { margin-bottom: .6rem; }
</style>
