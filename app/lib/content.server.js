import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fetchCollection, isLive } from './content.js';

// Pre-rendering: le collezioni del pannello admin da Supabase, le altre da /content/<nome>.json.
// Se Supabase non risponde il build fallisce, invece di pubblicare un sito senza contenuti.
export async function loadCollection(name) {
  if (isLive(name)) return fetchCollection(name);
  const raw = await readFile(join(process.cwd(), 'content', `${name}.json`), 'utf8');
  return JSON.parse(raw);
}
