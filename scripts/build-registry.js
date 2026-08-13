// Generates the shadcn-svelte registry item from the component source, so what people
// install can never drift away from what the tests here run against. CI re-runs this and
// fails if the committed JSON differs.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const source = await readFile('src/lib/alphabet-index/alphabet-index.svelte', 'utf8');
const types = await readFile('src/lib/alphabet-index/types.ts', 'utf8');
const grouping = await readFile('src/lib/alphabet-index/group.ts', 'utf8');

const registryItem = {
  $schema: 'https://shadcn-svelte.com/schema/registry-item.json',
  name: 'alphabet-index',
  type: 'registry:ui',
  title: 'Alphabet Index',
  description: 'An accessible alphabetical fast scroller with drag navigation and active-section tracking.',
  dependencies: [],
  registryDependencies: [],
  files: [
    { path: 'alphabet-index/alphabet-index.svelte', content: source, type: 'registry:ui', target: 'components/ui/alphabet-index/alphabet-index.svelte' },
    { path: 'alphabet-index/types.ts', content: types, type: 'registry:ui', target: 'components/ui/alphabet-index/types.ts' },
    { path: 'alphabet-index/group.ts', content: grouping, type: 'registry:ui', target: 'components/ui/alphabet-index/group.ts' }
  ]
};

const json = `${JSON.stringify(registryItem, null, 2)}\n`;

// registry/ is the reviewable copy that lives in git; static/r/ is generated ahead of the
// Vite build so the same file ships with the Pages site at a stable install URL.
await mkdir('registry', { recursive: true });
await writeFile('registry/alphabet-index.json', json);

await mkdir('static/r', { recursive: true });
await writeFile('static/r/alphabet-index.json', json);
