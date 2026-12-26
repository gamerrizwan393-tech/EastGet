import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const APIFY_ACTOR_ID = 'andrew_babo~video-downloader';
const APIFY_API_BASE = 'https://api.apify.com/v2';
const MAX_ALLOWED_ARTIFACTS = 200;
const MAX_POLL_MS = 180_000; // 3 minutes max wait for Actor download
const POLL_INTERVAL_MS = 3_000;

// Tracks only artifacts created by our server's Apify runs so the proxy never
// forwards arbitrary Key-Value Store records.
const allowedArtifacts = new Map<string, { fileName: string; createdAt: number }>();

function registerAllowedArtifact(storeId: string, key: string, fileName: string): void {
  const id = `${storeId}/${key}`;
  if (allowedArtifacts.size >= MAX_ALLOWED_ARTIFACTS) {
    const oldestKey = allowedArtifacts.keys().next().value;
    if (oldestKey) allowedArtifacts.delete(oldestKey);
  }
  allowedArtifacts.set(id, { fileName, createdAt: Date.now() });
}

function getApifyToken(): string {
  return (process.env.APIFY_API_TOKEN || '').trim();
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    h === 'localhost' ||
    h === '0.0.0.0' ||
    h === '::1' ||
    h === 'metadata.google.internal' ||
    h.endsWith('.local') ||
    h.endsWith('.internal')
  ) {
    return true;
  }
  // IPv4 private/loopback/link-local ranges
  const ipv4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true;
  }
  // IPv6 loopback / unique local / link-local
  if (h.startsWith('fc') || h.startsWith('fd') || h.startsWith('fe80:')) {
    return true;
  }
  return false;
}

function validateExternalMediaUrl(rawUrl: unknown): { ok: true; url: string } | { ok: false; error: string } {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { ok: false, error: 'Please provide a valid video URL.' };
  }
  const trimmed = rawUrl.trim();
  if (trimmed.length > 2048) {
    return { ok: false, error: 'URL is too long.' };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Invalid URL format.' };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only http:// and https:// URLs are supported.' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URLs with embedded credentials are not allowed.' };
  }
  if (isPrivateOrLocalHostname(parsed.hostname)) {
    return { ok: false, error: 'Local and private network URLs are not allowed.' };
  }
  return { ok: true, url: parsed.toString() };
}

function isSafeHttpUrl(candidate: unknown): candidate is string {
  if (typeof candidate !== 'string' || !candidate) return false;
  try {
    const u = new URL(candidate);
    return (u.protocol === 'https:' || u.protocol === 'http:') && !isPrivateOrLocalHostname(u.hostname);
  } catch {
    return false;
  }
}

function sanitizeFilename(raw: string, fallbackExt: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80);
  if (!cleaned) return `EasyGet_Media.${fallbackExt}`;
  return cleaned.includes('.') ? cleaned : `${cleaned}.${fallbackExt}`;
}

interface ApifyRunResponse {
  data?: {
    id?: string;
    status?: string;
    statusMessage?: string;
    defaultDatasetId?: string;
    defaultKeyValueStoreId?: string;
  };
  error?: { message?: string };
}

interface ApifyArtifact {
  name?: string;
  kv_key?: string;
  url?: string;
  bytes?: number;
}

interface ApifyActorOutput {
  status?: string;
  ok?: boolean;
  op?: string;
  reason?: string;
  message?: string;
  artifacts?: ApifyArtifact[];
  meta?: {
    title?: string;
    duration_sec?: number;
    width?: number;
    height?: number;
    fps?: number;
    download_sec?: number;
    direct_urls?: { video?: string; audio?: string };
  };
  ops?: string[];
  features?: unknown;
  vcpus?: number;
}

async function apifyFetchJson<T>(url: string, token: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: T }> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
    ...((init?.headers as Record<string, string>) || {}),
  };
  const resp = await fetch(url, { ...init, headers });
  const text = await resp.text();
  let data = {} as T;
  if (text) {
    try {
      data = JSON.parse(text) as T;
    } catch {
      data = {} as T;
    }
  }
  return { ok: resp.ok, status: resp.status, data };
}

async function runApifyActorAndFetchOutput(
  input: Record<string, unknown>,
  token: string,
  maxWaitMs = MAX_POLL_MS
): Promise<{
  runId: string;
  storeId: string;
  output: ApifyActorOutput | null;
  status: string;
  statusMessage?: string;
}> {
  const startUrl = `${APIFY_API_BASE}/acts/${APIFY_ACTOR_ID}/runs`;
  const started = await apifyFetchJson<ApifyRunResponse>(startUrl, token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!started.ok || !started.data.data?.id) {
    const errMsg = started.data.error?.message || `Apify API returned HTTP ${started.status}.`;
    throw new Error(errMsg);
  }

  const runId = started.data.data.id;
  let status = started.data.data.status || 'READY';
  let statusMessage = started.data.data.statusMessage;
  let datasetId = started.data.data.defaultDatasetId || '';
  let storeId = started.data.data.defaultKeyValueStoreId || '';

  const deadline = Date.now() + maxWaitMs;
  while (status !== 'SUCCEEDED' && status !== 'FAILED' && status !== 'ABORTED' && status !== 'TIMED-OUT') {
    if (Date.now() >= deadline) {
      throw new Error('Apify run timed out while waiting for the video to finish processing.');
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    const poll = await apifyFetchJson<ApifyRunResponse>(`${APIFY_API_BASE}/actor-runs/${encodeURIComponent(runId)}`, token);
    if (!poll.ok || !poll.data.data) {
      throw new Error(poll.data.error?.message || `Failed to poll Apify run (HTTP ${poll.status}).`);
    }
    status = poll.data.data.status || status;
    statusMessage = poll.data.data.statusMessage;
    datasetId = poll.data.data.defaultDatasetId || datasetId;
    storeId = poll.data.data.defaultKeyValueStoreId || storeId;
  }

  let output: ApifyActorOutput | null = null;
  // Check dataset items first (per Apify setup docs)
  if (datasetId) {
    const ds = await apifyFetchJson<ApifyActorOutput[]>(
      `${APIFY_API_BASE}/datasets/${encodeURIComponent(datasetId)}/items?clean=true&limit=5`,
      token
    );
    if (ds.ok && Array.isArray(ds.data) && ds.data.length > 0) {
      output = ds.data[0];
    }
  }
  // Fallback to default key-value store OUTPUT record
  if (!output && storeId) {
    const kv = await apifyFetchJson<ApifyActorOutput>(
      `${APIFY_API_BASE}/key-value-stores/${encodeURIComponent(storeId)}/records/OUTPUT`,
      token
    );
    if (kv.ok && kv.data && typeof kv.data === 'object' && Object.keys(kv.data).length > 0) {
      output = kv.data;
    }
  }

  return { runId, storeId, output, status, statusMessage };
}

function qualityToMaxHeight(quality?: unknown): number {
  const q = typeof quality === 'string' ? quality.toUpperCase() : '1080P';
  if (q === '8K') return 4320;
  if (q === '4K') return 2160;
  const num = Number.parseInt(q.replace(/[^0-9]/g, ''), 10);
  if (Number.isFinite(num) && num >= 144 && num <= 4320) return num;
  return 1080;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  const rateMap = new Map<string, { count: number; resetAt: number }>();
  const RATE_WINDOW_MS = 60_000;
  const RATE_MAX_REQUESTS = 15;

  const limitApifyRuns = (req: Request, res: Response, next: () => void): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const existing = rateMap.get(ip);
    if (!existing || now >= existing.resetAt) {
      rateMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
      next();
      return;
    }
    if (existing.count >= RATE_MAX_REQUESTS) {
      res.status(429).json({ ok: false, error: 'Too many requests. Please wait a minute and try again.' });
      return;
    }
    existing.count += 1;
    next();
  };

  app.get('/api/apify/status', (_req: Request, res: Response) => {
    const configured = Boolean(getApifyToken());
    res.json({
      configured,
      actor: 'andrew_babo/video-downloader',
    });
  });

  app.post('/api/apify/capabilities', limitApifyRuns, async (_req: Request, res: Response) => {
    const token = getApifyToken();
    if (!token) {
      res.status(503).json({
        ok: false,
        error: 'APIFY_API_TOKEN is not configured on the server. Add it in AI Studio Settings → Secrets.',
      });
      return;
    }
    try {
      const result = await runApifyActorAndFetchOutput(
        { op: 'capabilities', cleanup: 'on_success' },
        token,
        60_000
      );
      if (result.status !== 'SUCCEEDED') {
        res.status(502).json({
          ok: false,
          runId: result.runId,
          status: result.status,
          error: result.output?.message || result.statusMessage || `Actor run ended with status ${result.status}.`,
        });
        return;
      }
      res.json({
        ok: true,
        runId: result.runId,
        actor: 'andrew_babo/video-downloader',
        status: result.status,
        output: result.output,
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to run Apify capabilities check.',
      });
    }
  });

  app.post('/api/apify/download', limitApifyRuns, async (req: Request, res: Response) => {
    const token = getApifyToken();
    if (!token) {
      res.status(503).json({
        ok: false,
        error: 'APIFY_API_TOKEN is not configured on the server. Add it in AI Studio Settings → Secrets.',
      });
      return;
    }

    const body = (req.body || {}) as {
      url?: unknown;
      format?: unknown;
      quality?: unknown;
      op?: unknown;
    };

    const validated = validateExternalMediaUrl(body.url);
    if (!validated.ok) {
      res.status(400).json({ ok: false, error: validated.error });
      return;
    }

    const isAudio = body.format === 'MP3' || body.op === 'audio';
    const op = body.op === 'resolve' ? 'resolve' : isAudio ? 'audio' : 'full';
    const maxHeight = qualityToMaxHeight(body.quality);

    const actorInput: Record<string, unknown> = {
      op,
      source: validated.url,
      cleanup: 'on_success',
      options: isAudio
        ? { format: 'mp3' }
        : {
            min_height: Math.min(144, maxHeight),
            max_height: maxHeight,
            prefer_codec: 'h264',
          },
    };

    try {
      const result = await runApifyActorAndFetchOutput(actorInput, token, MAX_POLL_MS);
      const output = result.output;

      if (result.status !== 'SUCCEEDED' || output?.ok === false || output?.status === 'error') {
        res.status(502).json({
          ok: false,
          runId: result.runId,
          reason: output?.reason || result.status,
          error:
            output?.message ||
            result.statusMessage ||
            `Apify video-downloader ended with status ${result.status}.`,
        });
        return;
      }

      const ext = isAudio ? 'mp3' : 'mp4';
      const title = typeof output?.meta?.title === 'string' ? output.meta.title : '';
      const firstArtifact = Array.isArray(output?.artifacts) ? output.artifacts[0] : undefined;

      let downloadUrl = '';
      let fileName = sanitizeFilename(
        firstArtifact?.kv_key || title || `EasyGet_${isAudio ? 'Audio' : 'Video'}`,
        ext
      );

      // Prefer authenticated server-side artifact proxy when the Actor wrote a KV record
      if (
        result.storeId &&
        /^[a-zA-Z0-9]+$/.test(result.storeId) &&
        firstArtifact?.kv_key &&
        /^[a-zA-Z0-9._-]+$/.test(firstArtifact.kv_key)
      ) {
        registerAllowedArtifact(result.storeId, firstArtifact.kv_key, fileName);
        downloadUrl = `/api/apify/artifact/${encodeURIComponent(result.storeId)}/${encodeURIComponent(firstArtifact.kv_key)}`;
      } else if (isSafeHttpUrl(firstArtifact?.url)) {
        downloadUrl = firstArtifact.url;
      } else if (isAudio && isSafeHttpUrl(output?.meta?.direct_urls?.audio)) {
        downloadUrl = output.meta.direct_urls.audio;
      } else if (!isAudio && isSafeHttpUrl(output?.meta?.direct_urls?.video)) {
        downloadUrl = output.meta.direct_urls.video;
      }

      if (!downloadUrl) {
        res.status(502).json({
          ok: false,
          runId: result.runId,
          error: 'The Apify run completed, but no downloadable media URL or artifact was returned.',
        });
        return;
      }

      res.json({
        ok: true,
        runId: result.runId,
        op,
        downloadUrl,
        fileName,
        bytes: typeof firstArtifact?.bytes === 'number' ? firstArtifact.bytes : undefined,
        meta: {
          title: title || undefined,
          durationSec: output?.meta?.duration_sec,
          width: output?.meta?.width,
          height: output?.meta?.height,
          fps: output?.meta?.fps,
          downloadSec: output?.meta?.download_sec,
        },
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to extract video via Apify.',
      });
    }
  });

  // Streams only artifacts generated by our server's Apify runs without exposing APIFY_API_TOKEN
  app.get('/api/apify/artifact/:storeId/:key', async (req: Request, res: Response) => {
    const token = getApifyToken();
    const { storeId, key } = req.params;
    if (!token) {
      res.status(503).json({ ok: false, error: 'Apify server token is not configured.' });
      return;
    }
    if (!/^[a-zA-Z0-9]+$/.test(storeId) || !/^[a-zA-Z0-9._-]+$/.test(key)) {
      res.status(400).json({ ok: false, error: 'Invalid artifact identifier.' });
      return;
    }
    const entry = allowedArtifacts.get(`${storeId}/${key}`);
    if (!entry) {
      res.status(404).json({ ok: false, error: 'Artifact not found or expired.' });
      return;
    }

    try {
      const upstream = await fetch(
        `${APIFY_API_BASE}/key-value-stores/${encodeURIComponent(storeId)}/records/${encodeURIComponent(key)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!upstream.ok || !upstream.body) {
        res.status(502).json({ ok: false, error: `Could not fetch artifact (HTTP ${upstream.status}).` });
        return;
      }
      const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
      const contentLength = upstream.headers.get('content-length');
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${entry.fileName}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, no-store');
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }

      const reader = upstream.body.getReader();
      let closed = false;
      req.on('close', () => {
        closed = true;
        reader.cancel().catch(() => {});
      });
      while (!closed) {
        const { done, value } = await reader.read();
        if (done || closed) break;
        res.write(Buffer.from(value));
      }
      if (!closed) {
        res.end();
      }
    } catch {
      if (!res.headersSent) {
        res.status(502).json({ ok: false, error: 'Failed while streaming media artifact.' });
      } else {
        res.end();
      }
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(import.meta.dirname, 'dist');

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EasyGet server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start EasyGet server:', err);
  process.exit(1);
});
