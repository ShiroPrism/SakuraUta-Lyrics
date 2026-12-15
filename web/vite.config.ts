import { createReadStream, existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig, type Plugin } from 'vite';

const WEB_ROOT = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(WEB_ROOT, '..');
const SITE_DATA_DIR = path.join(REPO_ROOT, 'site', 'data');
const SITE_PACKS_DIR = path.join(REPO_ROOT, 'site', 'packs');
const CATALOG_DIR = path.join(REPO_ROOT, 'catalog');

const MIME_TYPES: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.suta': 'application/json; charset=utf-8',
  '.lrc': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.zip': 'application/zip',
  '.svg': 'image/svg+xml'
};

function isInside(baseDir: string, targetPath: string): boolean {
  const rel = path.relative(baseDir, targetPath);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

function serveRepoStaticAssets(): Plugin {
  const mountMap: Array<[string, string]> = [
    ['/data/', SITE_DATA_DIR],
    ['/packs/', SITE_PACKS_DIR],
    ['/catalog/', CATALOG_DIR]
  ];

  const handleRequest = async (req: IncomingMessage, res: ServerResponse): Promise<boolean> => {
    const rawUrl = req.url || '/';
    const pathname = rawUrl.split('?')[0] || '/';

    for (const [prefix, baseDir] of mountMap) {
      if (!pathname.startsWith(prefix)) continue;

      let decodedRel: string;
      try {
        decodedRel = decodeURIComponent(pathname.slice(prefix.length));
      } catch {
        res.statusCode = 400;
        res.end('Bad Request');
        return true;
      }

      const targetPath = path.resolve(baseDir, decodedRel);
      if (!isInside(baseDir, targetPath) || !existsSync(targetPath)) {
        res.statusCode = 404;
        res.end('Not Found');
        return true;
      }

      const st = await stat(targetPath);
      if (!st.isFile()) {
        res.statusCode = 404;
        res.end('Not Found');
        return true;
      }

      const ext = path.extname(targetPath).toLowerCase();
      res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
      res.setHeader('Content-Length', String(st.size));
      createReadStream(targetPath).pipe(res);
      return true;
    }

    return false;
  };

  return {
    name: 'serve-repo-static-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        void handleRequest(req, res).then(
          (handled) => {
            if (!handled) next();
          },
          (err) => next(err)
        );
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        void handleRequest(req, res).then(
          (handled) => {
            if (!handled) next();
          },
          (err) => next(err)
        );
      });
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [vue(), tailwindcss(), serveRepoStaticAssets()],
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
