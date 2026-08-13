<script lang="ts">
  let { code, label = 'code' }: { code: string; label?: string } = $props();

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout>;

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      copied = true;
      clearTimeout(timer);
      timer = setTimeout(() => (copied = false), 1400);
    } catch {
      // Clipboard access can be refused (insecure context, permissions). The code is
      // selectable either way, so there is nothing useful to say about it.
    }
  }
</script>

<div class="block">
  <pre><code>{code}</code></pre>
  <button type="button" onclick={copy} aria-label={`Copy ${label}`}>{copied ? 'Copied' : 'Copy'}</button>
</div>

<style>
  .block { position: relative; }

  pre {
    overflow-x: auto;
    margin: 0;
    border: 1px solid #27272a;
    border-radius: .6rem;
    background: #18181b;
    padding: .85rem 1rem;
    color: #e4e4e7;
    font-size: .78125rem;
    line-height: 1.55;
    tab-size: 2;
  }

  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }

  button {
    position: absolute;
    top: .5rem;
    right: .5rem;
    border: 1px solid #3f3f46;
    border-radius: .35rem;
    background: #27272a;
    padding: .2rem .5rem;
    color: #d4d4d8;
    font: inherit;
    font-size: .6875rem;
    cursor: pointer;
    opacity: 0;
    transition: opacity .15s;
  }

  /* Keep it reachable by keyboard even while it is visually hidden on hover-capable
     devices, and always visible where there is no hover. */
  .block:hover button,
  button:focus-visible { opacity: 1; }

  @media (hover: none) {
    button { opacity: 1; }
  }

  button:hover { background: #3f3f46; color: #fafafa; }
</style>
