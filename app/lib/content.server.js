import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Legge una collezione da /content/<nome>.json al build (pre-rendering).
// Da sostituire con la chiamata al CMS mantenendo la stessa forma dei dati.
export async function loadCollection(name) {
  const raw = await readFile(join(process.cwd(), 'content', `${name}.json`), 'utf8');
  return JSON.parse(raw);
}
