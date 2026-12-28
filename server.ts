import express, {type Request, type Response} from 'express';
import path from 'path';
import {createServer as createViteServer} from 'vite';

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
