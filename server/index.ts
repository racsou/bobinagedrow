import http from 'node:http';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import { DesignService, DesignServiceError } from './designService.js';

export function createStatorServer(dataDir?: string) {
  const app = express();
  const service = new DesignService(dataDir);

  app.use(
    cors({
      origin: [/^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/],
    }),
  );
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'stator-designer-sync' });
  });

  app.get('/api/design/current', (_req, res) => {
    res.json(service.getCurrentDesign());
  });

  app.put('/api/design/current', (req, res) => {
    const project = service.replaceCurrentDesign(req.body);
    res.json({ project });
  });

  app.post('/api/design/stator', (req, res) => {
    const project = service.createStator(req.body ?? {});
    res.status(201).json({ project });
  });

  app.patch('/api/design/dimensions', (req, res) => {
    const result = service.updateStatorDimensions(req.body ?? {});
    res.json(result);
  });

  app.patch('/api/design/slots', (req, res) => {
    const { slotCount, forceRemoveInvalidConnections } = req.body ?? {};
    const project = service.setSlotCount(
      Number(slotCount),
      Boolean(forceRemoveInvalidConnections),
    );
    res.json({ project });
  });

  app.get('/api/design/slots/:slotRef', (req, res) => {
    const details = service.getSlotDetails(req.params.slotRef);
    res.json(details);
  });

  app.post('/api/design/connections', (req, res) => {
    const connection = service.createConnection(req.body ?? {});
    res.status(201).json({ connection });
  });

  app.patch('/api/design/connections/:id/color', (req, res) => {
    const connection = service.updateConnectionColor(
      req.params.id,
      String(req.body?.color ?? ''),
    );
    res.json({ connection });
  });

  app.delete('/api/design/connections/:id', (req, res) => {
    const result = service.deleteConnection(req.params.id);
    res.json(result);
  });

  app.get('/api/design/groups', (_req, res) => {
    res.json({ groups: service.getWindingGroups() });
  });

  app.post('/api/design/groups', (req, res) => {
    const group = service.createWindingGroup(
      String(req.body?.name ?? ''),
      String(req.body?.color ?? '#EF4444'),
    );
    res.status(201).json({ group });
  });

  app.get('/api/design/export', (req, res) => {
    const format = req.query.format === 'svg' ? 'svg' : 'json';
    res.json(service.exportDesign(format));
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof DesignServiceError) {
      res.status(err.statusCode).json({
        error: err.message,
        details: err.details,
      });
      return;
    }
    const message = err instanceof Error ? err.message : 'Internal server error';
    res.status(500).json({ error: message });
  });

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ server: httpServer });

  wss.on('connection', (socket) => {
    const { project } = service.getCurrentDesign();
    socket.send(JSON.stringify({ type: 'design:updated', project }));
  });

  service.onChange((project) => {
    const payload = JSON.stringify({ type: 'design:updated', project });
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  });

  return { app, httpServer, wss, service };
}

const isMain =
  process.argv[1] &&
  import.meta.url.endsWith(pathToEnd(process.argv[1]));

function pathToEnd(p: string): string {
  return p.replace(/\\/g, '/').split('/').slice(-2).join('/');
}

if (isMain) {
  const port = Number(process.env.STATOR_SERVER_PORT || 43110);
  const { httpServer } = createStatorServer();
  httpServer.listen(port, '127.0.0.1', () => {
    console.log(`Stator Designer local sync server listening on http://127.0.0.1:${port}`);
  });
}
