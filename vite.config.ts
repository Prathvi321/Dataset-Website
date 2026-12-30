import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const MIME_TYPES: Record<string, string> = {
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.json': 'application/json; charset=utf-8',
  '.jsonl': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.py': 'text/plain; charset=utf-8',
  '.cpp': 'text/plain; charset=utf-8',
  '.h': 'text/plain; charset=utf-8',
  '.hpp': 'text/plain; charset=utf-8',
  '.step': 'text/plain; charset=utf-8',
  '.stp': 'text/plain; charset=utf-8',
  '.npz': 'application/octet-stream',
};

function createDatasetMiddleware(datasetRepoDir: string) {
  const resolvedRoot = path.resolve(datasetRepoDir);

  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const rawUrl = req.url ?? '/';
    const cleanPath = rawUrl.split('?')[0];
    let decodedPath: string;
    try {
      decodedPath = decodeURIComponent(cleanPath);
    } catch {
      res.statusCode = 400;
      res.end('Bad Request');
      return;
    }

    const relativePath = decodedPath.replace(/^\/+/, '');
    const targetPath = path.resolve(resolvedRoot, relativePath);

    // Prevent path traversal outside dataset-repo/
    if (
      targetPath !== resolvedRoot &&
      !targetPath.startsWith(resolvedRoot + path.sep)
    ) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    if (!fs.existsSync(targetPath)) {
      next();
      return;
    }

    const stat = fs.statSync(targetPath);
    if (!stat.isFile()) {
      next();
      return;
    }

    const ext = path.extname(targetPath).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Accept-Ranges', 'bytes');

    const range = req.headers.range;
    if (range && range.startsWith('bytes=')) {
      const [startStr, endStr] = range.replace('bytes=', '').split('-');
      const start = startStr ? parseInt(startStr, 10) : 0;
      const end = endStr ? parseInt(endStr, 10) : stat.size - 1;

      if (
        Number.isNaN(start) ||
        Number.isNaN(end) ||
        start > end ||
        end >= stat.size
      ) {
        res.statusCode = 416;
        res.setHeader('Content-Range', `bytes */${stat.size}`);
        res.end();
        return;
      }

      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      res.setHeader('Content-Length', String(end - start + 1));
      fs.createReadStream(targetPath, { start, end }).pipe(res);
      return;
    }

    res.setHeader('Content-Length', String(stat.size));
    fs.createReadStream(targetPath).pipe(res);
  };
}

function localDatasetPlugin(): Plugin {
  const datasetRepoDir = path.resolve(__dirname, '..', 'dataset-repo');
  const toolsDatasetRepoDir = path.resolve(__dirname, '..', 'tools-dataset-repo');
  return {
    name: 'local-dataset-middleware',
    configureServer(server) {
      server.middlewares.use('/dataset', createDatasetMiddleware(datasetRepoDir));
      server.middlewares.use('/tools-dataset', createDatasetMiddleware(toolsDatasetRepoDir));
    },
    configurePreviewServer(server) {
      server.middlewares.use('/dataset', createDatasetMiddleware(datasetRepoDir));
      server.middlewares.use('/tools-dataset', createDatasetMiddleware(toolsDatasetRepoDir));
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localDatasetPlugin()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
