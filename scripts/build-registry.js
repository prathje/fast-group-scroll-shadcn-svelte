// Generates the shadcn-svelte registry item from the component source, so what people
// install can never drift away from what the tests here run against. CI re-runs this and
// fails if the committed JSON differs.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const source = await readFile('src/lib/fast-group-scroll/fast-group-scroll.svelte', 'utf8');
const types = await readFile('src/lib/fast-group-scroll/types.ts', 'utf8');
const grouping = await readFile('src/lib/fast-group-scroll/group.ts', 'utf8');

const registryItem = {
  $schema: 'https://shadcn-svelte.com/schema/registry-item.json',
  name: 'fast-group-scroll',
  type: 'registry:ui',
  title: 'Fast Group Scroll',
  description: 'An accessible fast scroller for long grouped lists, with drag navigation and active-section tracking.',
  dependencies: [],
  registryDependencies: [],
  files: [
    { path: 'fast-group-scroll/fast-group-scroll.svelte', content: source, type: 'registry:ui', target: 'components/ui/fast-group-scroll/fast-group-scroll.svelte' },
    { path: 'fast-group-scroll/types.ts', content: types, type: 'registry:ui', target: 'components/ui/fast-group-scroll/types.ts' },
    { path: 'fast-group-scroll/group.ts', content: grouping, type: 'registry:ui', target: 'components/ui/fast-group-scroll/group.ts' }
  ]
};

const json = `${JSON.stringify(registryItem, null, 2)}\n`;

// registry/ is the reviewable copy that lives in git; static/r/ is generated ahead of the
// Vite build so the same file ships with the Pages site at a stable install URL.
await mkdir('registry', { recursive: true });
await writeFile('registry/fast-group-scroll.json', json);

await mkdir('static/r', { recursive: true });
await writeFile('static/r/fast-group-scroll.json', json);
