// Sert le build statique sous /pixel_perfect_site/, comme GitHub Pages.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const BASE = '/pixel_perfect_site/';
const ROOT = 'dist/pixel-perfect-site/browser';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  try {
    if (!pathname.startsWith(BASE)) throw new Error('hors du site');
    const relative = decodeURIComponent(pathname.slice(BASE.length));
    const file = normalize(
      !relative || relative.endsWith('/') ? `${relative}index.html` : relative,
    );
    if (file.startsWith('..')) throw new Error('hors du dossier');
    const content = await readFile(join(ROOT, file));
    response.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
    });
    response.end(content);
  } catch {
    response.writeHead(404).end();
  }
}).listen(4173, '127.0.0.1');
