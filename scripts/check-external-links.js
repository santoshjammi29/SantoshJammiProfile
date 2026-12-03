import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';

async function links(directory) {
  const found = new Set();
  for (const entry of await readdir(directory, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const text = await readFile(resolve(entry.parentPath, entry.name), 'utf8');
    for (const [, raw] of text.matchAll(/<a\b[^>]*?\bhref="(https:\/\/[^"]+)"/g)) {
      const url = new URL(raw.replaceAll('&amp;', '&'));
      url.hash = '';
      if (!url.username && !url.password) found.add(url.href);
    }
  }
  return [...found].sort();
}

async function status(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const options = { signal: controller.signal, headers: { 'User-Agent': 'Portfolio link monitor' } };
    let response = await fetch(url, { ...options, method: 'HEAD' });
    if ([404, 405, 410, 501].includes(response.status)) {
      response = await fetch(url, { ...options, method: 'GET' });
      await response.body?.cancel();
    }
    return response.status;
  } catch {
    return 0;
  } finally {
    clearTimeout(timeout);
  }
}

const targets = await links('dist');
let missing = 0;
let blocked = 0;
for (let offset = 0; offset < targets.length; offset += 8) {
  await Promise.all(targets.slice(offset, offset + 8).map(async (target) => {
    const result = await status(target);
    if (result === 404 || result === 410) {
      missing++;
      console.error('Missing', result, target);
    } else if (result < 200 || result >= 400) {
      blocked++;
      console.warn('Review manually', result || 'network error', target);
    }
  }));
}
console.log(targets.length + ' external URLs checked. ' + missing + ' missing. ' + blocked + ' inconclusive.');
process.exitCode = missing ? 1 : 0;
