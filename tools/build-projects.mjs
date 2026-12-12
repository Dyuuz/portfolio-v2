#!/usr/bin/env node
// Generates static project pages: data/projects/*.json  ->  project/<slug>.html
// Usage (from the site root):  node tools/build-projects.mjs
// "category" in each JSON picks the template: app + backend -> Template A, data -> Template B.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderApp } from './templates/app.mjs';
import { renderData } from './templates/data.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, 'data', 'projects');
const outDir = join(root, 'project');
mkdirSync(outDir, { recursive: true });

const projects = readdirSync(dataDir).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(readFileSync(join(dataDir, f), 'utf8')))
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

for (const p of projects) {
  if (!['app', 'backend', 'data'].includes(p.category)) throw new Error(`${p.slug}: category must be app | backend | data`);
  const siblings = projects.filter(x => x.category === p.category);
  const html = p.category === 'data' ? renderData(p, siblings) : renderApp(p, siblings);
  writeFileSync(join(outDir, `${p.slug}.html`), html);
  console.log(`built project/${p.slug}.html  (${p.category === 'data' ? 'data template' : 'app template'})`);
}
