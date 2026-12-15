#!/usr/bin/env node
import { createReadStream, existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB_DIST_DIR = path.join(REPO_ROOT, 'web', 'dist');
const SITE_DIR = path.join(REPO_ROOT, 'site');
const CATALOG_DIR = path.join(REPO_ROOT, 'catalog');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.zip': 'application/zip',
  '.suta': 'application/json; charset=utf-8',
  '.lrc': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function isInside(baseDir, targetPath) {
  const rel = path.relative(baseDir, targetPath);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

const port = Number.parseInt(process.env.PORT || '4173', 10);

const server = createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
    let decodedPath = decodeURIComponent(reqUrl.pathname);
    if (decodedPath === '/') {
      decodedPath = '/index.html';
    }

    let baseDir = existsSync(WEB_DIST_DIR) ? WEB_DIST_DIR : SITE_DIR;
    let relPath = decodedPath.slice(1);

    if (decodedPath.startsWith('/catalog/')) {
      baseDir = CATALOG_DIR;
      relPath = decodedPath.slice('/catalog/'.length);
    } else if (decodedPath.startsWith('/data/')) {
      baseDir = path.join(SITE_DIR, 'data');
      relPath = decodedPath.slice('/data/'.length);
    } else if (decodedPath.startsWith('/packs/')) {
      baseDir = path.join(SITE_DIR, 'packs');
      relPath = decodedPath.slice('/packs/'.length);
    }

    const targetPath = path.resolve(baseDir, relPath);
    if (!isInside(baseDir, targetPath) || !existsSync(targetPath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const st = await stat(targetPath);
    if (!st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(targetPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Content-Length': String(st.size)
    });
    createReadStream(targetPath).pipe(res);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(err instanceof Error ? err.message : 'Internal Server Error');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`SakuraUta Lyrics preview running at http://127.0.0.1:${port}`);
});
