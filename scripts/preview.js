import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.xml': 'application/xml', '.py': 'text/plain; charset=utf-8',
};

export function preview(directory, base = '/') {
  const root = resolve(directory);
  if (!/^\/(?:[a-z0-9_-]+\/)*$/i.test(base)) throw new Error('Use a slash-delimited preview base.');
  return createServer(async (request, response) => {
    try {
      if (!['GET', 'HEAD'].includes(request.method)) {
        response.writeHead(405, { Allow: 'GET, HEAD' }).end();
        return;
      }
      const url = new URL(request.url, 'http://localhost');
      if (!url.pathname.startsWith(base)) {
        response.writeHead(404).end('Not found');
        return;
      }
      const pathname = decodeURIComponent(url.pathname.slice(base.length));
      const filename = resolve(root, pathname || 'index.html');
      if (!filename.startsWith(root + sep)) {
        response.writeHead(404).end('Not found');
        return;
      }
      let file = filename;
      if ((await stat(file)).isDirectory()) {
        if (!url.pathname.endsWith('/')) {
          response.writeHead(308, { Location: url.pathname + '/' + url.search }).end();
          return;
        }
        file = resolve(filename, 'index.html');
      }
      const info = await stat(file);
      if (!info.isFile()) throw new Error('Missing file');
      response.writeHead(200, {
        'Content-Type': types[extname(file)] ?? 'text/plain; charset=utf-8',
        'Content-Length': info.size, 'X-Content-Type-Options': 'nosniff',
      });
      if (request.method === 'HEAD') response.end();
      else createReadStream(file).on('error', () => response.destroy()).pipe(response);
    } catch {
      const missing = resolve(root, '404.html');
      const errorPage = await stat(missing).catch(() => null);
      if (!errorPage?.isFile()) {
        response.writeHead(404).end('Not found');
        return;
      }
      response.writeHead(404, { 'Content-Type': types['.html'], 'Content-Length': errorPage.size });
      if (request.method === 'HEAD') response.end();
      else createReadStream(missing).on('error', () => response.destroy()).pipe(response);
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const base = process.env.PREVIEW_BASE ?? '/SantoshJammiProfile/';
  const port = Number(process.env.PORT ?? 4173);
  preview('dist', base).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}${base}`));
}
