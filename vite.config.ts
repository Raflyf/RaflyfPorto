import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

type ApiRequest = IncomingMessage & {
  body?: unknown;
  query?: Record<string, string>;
};

type ApiResponse = ServerResponse & {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  send: (data: unknown) => void;
};

type ApiHandler = (req: ApiRequest, res: ApiResponse) => void | Promise<void>;

function injectLocalServerEnv(mode: string, root: string) {
  // Local dev/preview only: Vercel injects env vars on the platform, while Vite only
  // exposes VITE_* to client code. Load full .env* into server process.env (never client).
  const env = loadEnv(mode, root, '');
  for (const [key, value] of Object.entries(env)) {
    if (!(key in process.env)) process.env[key] = value;
  }
}

function createVercelApiMiddleware(loadModule: (apiFilePath: string) => Promise<unknown>) {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (!req.url?.startsWith('/api/')) {
      return next();
    }

    const urlObj = new URL(req.url, 'http://localhost');
    const endpoint = urlObj.pathname.replace(/^\/api\//, '').split('?')[0];
    if (!endpoint || endpoint.startsWith('_') || endpoint.includes('..') || endpoint.includes('/')) {
      return next();
    }
    const apiDir = path.resolve(__dirname, 'api');
    const apiFilePath = ['.ts', '.js']
      .map((ext) => path.resolve(apiDir, `${endpoint}${ext}`))
      .find((candidate) => candidate.startsWith(`${apiDir}${path.sep}`) && fs.existsSync(candidate));

    if (!apiFilePath) {
      return next();
    }

    try {
      let body: unknown = {};
      if (req.method && ['POST', 'PUT', 'PATCH'].includes(req.method)) {
        const buffers: Buffer[] = [];
        for await (const chunk of req) {
          buffers.push(chunk as Buffer);
        }
        const rawData = Buffer.concat(buffers).toString();
        try {
          body = JSON.parse(rawData) as unknown;
        } catch {
          body = rawData;
        }
      }

      const apiReq = req as ApiRequest;
      apiReq.body = body;
      apiReq.query = Object.fromEntries(urlObj.searchParams.entries());

      const apiRes = res as ApiResponse;
      apiRes.status = function (code: number) {
        this.statusCode = code;
        return this;
      };
      apiRes.json = function (data: unknown) {
        this.setHeader('Content-Type', 'application/json');
        this.end(JSON.stringify(data));
      };
      apiRes.send = function (data: unknown) {
        this.end(data as string);
      };

      const mod: unknown = await loadModule(apiFilePath);
      const handler = ((mod as { default?: unknown }).default ?? mod) as ApiHandler;

      if (typeof handler === 'function') {
        await handler(apiReq, apiRes);
      } else {
        apiRes.status(500).json({ error: `Handler not found in api/${endpoint}` });
      }
    } catch (err) {
      console.error(`[Vite API Middleware Error] ${endpoint}:`, err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
      }
    }
  };
}

function vercelApiDevPlugin(): Plugin {
  return {
    name: 'vercel-api-dev-middleware',
    configureServer(server) {
      injectLocalServerEnv(server.config.mode, server.config.root);
      server.middlewares.use(createVercelApiMiddleware((filePath) => server.ssrLoadModule(filePath)));
    },
    configurePreviewServer(server) {
      injectLocalServerEnv(server.config.mode, server.config.root);
      server.middlewares.use(createVercelApiMiddleware((filePath) => import(pathToFileURL(filePath).href)));
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), vercelApiDevPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2020',
    modulePreload: { polyfill: false },
    chunkSizeWarningLimit: 600,
  },
});
