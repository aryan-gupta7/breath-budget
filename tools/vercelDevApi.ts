import type { IncomingMessage, ServerResponse } from 'node:http';
import { readFileSync } from 'node:fs';
import type { Plugin, PreviewServer, ViteDevServer } from 'vite';
import { loadEnv } from 'vite';

/**
 * Local stand-in for the Vercel runtime (no login needed):
 *  - dev server: mounts api/explain.ts at /api/explain, env read from .env* (server side only)
 *  - dev and preview: applies the security headers from vercel.json so the CSP can be tested
 * Production uses Vercel itself; this file is never part of the build output.
 */
interface VercelHeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}

const headerRules = (): VercelHeaderRule[] => {
  const raw = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers?: VercelHeaderRule[] };
  return raw.headers ?? [];
};

const applyHeaders = (rules: VercelHeaderRule[], url: string, res: ServerResponse): void => {
  for (const rule of rules) {
    const re = new RegExp(`^${rule.source}$`);
    if (re.test(url.split('?')[0] ?? '')) {
      for (const h of rule.headers) res.setHeader(h.key, h.value);
    }
  }
};

const toRequest = async (req: IncomingMessage): Promise<Request> => {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const host = req.headers.host ?? 'localhost';
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === 'string') headers.set(k, v);
  }
  const method = req.method ?? 'GET';
  const init: RequestInit = { method, headers };
  if (method !== 'GET' && method !== 'HEAD') init.body = Buffer.concat(chunks);
  return new Request(`http://${host}${req.url ?? '/'}`, init);
};

export function vercelDevApi(): Plugin {
  const rules = headerRules();
  return {
    name: 'breath-budget-vercel-dev-api',
    configureServer(server: ViteDevServer) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      for (const key of [
        'GEMINI_API_KEY',
        'GEMINI_MODEL',
        'GEMINI_THINKING_LEVEL',
        'IP_HASH_SALT',
        'ALLOWED_ORIGIN',
        'RATE_LIMIT_PER_MIN',
        'RATE_LIMIT_PER_DAY',
      ]) {
        const value = env[key];
        if (value !== undefined && value !== '') process.env[key] = value;
      }
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/explain')) {
          next();
          return;
        }
        void (async () => {
          try {
            const mod = (await server.ssrLoadModule('/api/explain.ts')) as Record<
              string,
              (r: Request) => Response | Promise<Response>
            >;
            const fn = mod[req.method ?? 'POST'] ?? mod.POST;
            if (fn === undefined) throw new Error('no handler');
            const response = await fn(await toRequest(req));
            res.statusCode = response.status;
            response.headers.forEach((v, k) => res.setHeader(k, v));
            res.end(Buffer.from(await response.arrayBuffer()));
          } catch (err) {
            server.config.logger.error(
              `api/explain failed: ${(err as Error).name} ${(err as Error).message}`,
            );
            res.statusCode = 500;
            res.end('{"error":{"code":"internal"}}');
          }
        })();
      });
    },
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use((req, res, next) => {
        applyHeaders(rules, req.url ?? '/', res);
        next();
      });
    },
  };
}
