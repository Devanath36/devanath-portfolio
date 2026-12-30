import crypto from 'crypto';
import express, {type Request, type Response} from 'express';
import fs from 'fs/promises';
import path from 'path';
import {createServer as createViteServer} from 'vite';

interface StoredContactInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: string;
  isoTimestamp: string;
}

const CONTACT_DATA_DIR = path.resolve(process.cwd(), 'data');
const CONTACT_DATA_FILE = path.join(CONTACT_DATA_DIR, 'contact-submissions.json');
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 8;
const rateBuckets = new Map<string, number[]>();

let writeQueue: Promise<void> = Promise.resolve();

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(clientKey) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(clientKey, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(clientKey, recent);
  return true;
}

function appendContactInquiry(entry: StoredContactInquiry): Promise<void> {
  const task = writeQueue.then(async () => {
    await fs.mkdir(CONTACT_DATA_DIR, {recursive: true});
    let existing: StoredContactInquiry[] = [];
    try {
      const raw = await fs.readFile(CONTACT_DATA_FILE, 'utf8');
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed as StoredContactInquiry[];
    } catch {
      existing = [];
    }
    const updated = [entry, ...existing].slice(0, 500);
    const tmpFile = `${CONTACT_DATA_FILE}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(updated, null, 2), 'utf8');
    await fs.rename(tmpFile, CONTACT_DATA_FILE);
  });
  writeQueue = task.catch(() => {
    // Keep queue usable even after a write error.
  });
  return task;
}

function parseCliArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  const inline = process.argv.find((arg) => arg.startsWith(`${flag}=`));
  return inline ? inline.slice(flag.length + 1) : undefined;
}

const cliPort = Number(parseCliArg('--port'));
const PORT =
  Number.isFinite(cliPort) && cliPort > 0 ? cliPort : Number(process.env.PORT) || 3000;
const HOST = parseCliArg('--host') || '0.0.0.0';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({limit: '16kb'}));

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many submissions. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({error: 'Name must be between 2 and 80 characters.'});
      return;
    }
    if (!email || email.length > 160 || !EMAIL_REGEX.test(email)) {
      res.status(400).json({error: 'Please provide a valid email address.'});
      return;
    }
    if (subject.length < 3 || subject.length > 120) {
      res.status(400).json({error: 'Subject must be between 3 and 120 characters.'});
      return;
    }
    if (message.length < 15 || message.length > 1000) {
      res.status(400).json({error: 'Message must be between 15 and 1000 characters.'});
      return;
    }

    const stamp = Date.now().toString(36).toUpperCase().slice(-5);
    const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
    const id = `MSG-${stamp}-${rand}`;
    const now = new Date();
    const submittedAt = new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(now);

    const inquiry: StoredContactInquiry = {
      id,
      name,
      email,
      subject,
      message,
      submittedAt,
      isoTimestamp: now.toISOString(),
    };

    try {
      await appendContactInquiry(inquiry);
      res.status(201).json({ok: true, id, submittedAt});
    } catch (err) {
      console.error('Failed to persist contact submission:', err);
      res.status(500).json({error: 'Could not save your message on the server right now.'});
    }
  });

  let viteInstance: Awaited<ReturnType<typeof createViteServer>> | null = null;
  if (!IS_PRODUCTION) {
    const publicDir = path.resolve(process.cwd(), 'public');
    app.use('/assets', express.static(path.resolve(publicDir, 'assets'), {maxAge: '1h'}));
    app.get('/favicon.svg', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.sendFile(path.resolve(publicDir, 'favicon.svg'));
    });

    viteInstance = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(viteInstance.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`Personal Portfolio server listening on http://localhost:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => {
      if (viteInstance) {
        void viteInstance.close().finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
