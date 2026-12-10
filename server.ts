import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { createDefaultGroupState } from './src/data/guishanData';
import type { GroupId, GroupState } from './src/types/project';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'groups-state.json');

const PASSCODES: Record<GroupId, string> = {
  group1: '1111',
  group2: '2222',
  group3: '3333',
  group4: '4444',
};

const ALL_GROUP_IDS: GroupId[] = ['group1', 'group2', 'group3', 'group4'];

function loadInitialGroups(): Record<GroupId, GroupState> {
  const defaults: Record<GroupId, GroupState> = {
    group1: createDefaultGroupState('group1'),
    group2: createDefaultGroupState('group2'),
    group3: createDefaultGroupState('group3'),
    group4: createDefaultGroupState('group4'),
  };

  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<Record<GroupId, GroupState>>;
      for (const id of ALL_GROUP_IDS) {
        if (parsed[id]) {
          defaults[id] = { ...defaults[id], ...parsed[id] };
        }
      }
    }
  } catch (err) {
    console.error('Failed to read saved group state:', err);
  }
  return defaults;
}

const groupsState: Record<GroupId, GroupState> = loadInitialGroups();

function persistGroups() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(groupsState, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write group state:', err);
  }
}

const sseClients = new Set<express.Response>();

function broadcastState(eventName: string, payload: unknown) {
  const data = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    client.write(data);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // SSE stream for real-time sync between Representative & Member View Mode
  app.get('/api/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    res.write(`event: init\ndata: ${JSON.stringify(groupsState)}\n\n`);
    sseClients.add(res);

    const heartbeat = setInterval(() => {
      res.write(': ping\n\n');
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
  });

  // Get all 4 groups
  app.get('/api/groups', (_req, res) => {
    res.json(groupsState);
  });

  // Verify passcode for Representative A / B edit mode
  app.post('/api/auth/verify', (req, res) => {
    const { groupId, passcode, slot, holderName } = req.body as {
      groupId?: GroupId;
      passcode?: string;
      slot?: 'repA' | 'repB';
      holderName?: string;
    };

    if (!groupId || !PASSCODES[groupId]) {
      res.status(400).json({ ok: false, error: '無效的組別代碼' });
      return;
    }

    if (String(passcode || '').trim() !== PASSCODES[groupId]) {
      res.status(401).json({ ok: false, error: '小組通行碼不正確（預設為 1111～4444）' });
      return;
    }

    if (slot === 'repA' || slot === 'repB') {
      const current = groupsState[groupId];
      current.activeLocks = {
        ...current.activeLocks,
        [slot]: {
          holderName: holderName || (slot === 'repA' ? '代表 A' : '代表 B'),
          field: null,
          updatedAt: Date.now(),
        },
      };
      current.updatedAt = Date.now();
      persistGroups();
      broadcastState('group-update', current);
    }

    res.json({ ok: true, group: groupsState[groupId] });
  });

  // Update field lock status (field-level concurrency guard)
  app.post('/api/groups/:groupId/lock', (req, res) => {
    const groupId = req.params.groupId as GroupId;
    if (!groupsState[groupId]) {
      res.status(404).json({ ok: false, error: '找不到該組別' });
      return;
    }

    const { slot, field, holderName } = req.body as {
      slot?: 'repA' | 'repB';
      field?: string | null;
      holderName?: string;
    };

    if (slot === 'repA' || slot === 'repB') {
      const current = groupsState[groupId];
      current.activeLocks = {
        ...current.activeLocks,
        [slot]: {
          holderName: holderName || (slot === 'repA' ? '代表 A' : '代表 B'),
          field: field ?? null,
          updatedAt: Date.now(),
        },
      };
      broadcastState('group-update', current);
    }

    res.json({ ok: true });
  });

  // Update group state
  app.patch('/api/groups/:groupId', (req, res) => {
    const groupId = req.params.groupId as GroupId;
    if (!groupsState[groupId]) {
      res.status(404).json({ ok: false, error: '找不到該組別' });
      return;
    }

    const patch = req.body as Partial<GroupState>;
    const current = groupsState[groupId];

    const updated: GroupState = {
      ...current,
      ...patch,
      groupId,
      dimensions: patch.dimensions
        ? {
            ...current.dimensions,
            ...patch.dimensions,
            dim5Materials: Array.isArray(patch.dimensions.dim5Materials)
              ? patch.dimensions.dim5Materials.slice(0, 3)
              : current.dimensions.dim5Materials,
          }
        : current.dimensions,
      futureLab: patch.futureLab
        ? { ...current.futureLab, ...patch.futureLab }
        : current.futureLab,
      arChecklist: patch.arChecklist
        ? { ...current.arChecklist, ...patch.arChecklist }
        : current.arChecklist,
      updatedAt: Date.now(),
    };

    groupsState[groupId] = updated;
    persistGroups();
    broadcastState('group-update', updated);
    res.json(updated);
  });

  // Reset a specific group
  app.post('/api/groups/:groupId/reset', (req, res) => {
    const groupId = req.params.groupId as GroupId;
    if (!groupsState[groupId]) {
      res.status(404).json({ ok: false, error: '找不到該組別' });
      return;
    }
    groupsState[groupId] = createDefaultGroupState(groupId);
    persistGroups();
    broadcastState('group-update', groupsState[groupId]);
    res.json(groupsState[groupId]);
  });

  // Mount Vite or static dist
  if (process.env.NODE_ENV !== 'production') {
    let viteMiddleware: express.RequestHandler | null = null;
    const viteReady = createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    })
      .then((vite) => {
        viteMiddleware = vite.middlewares;
        return vite;
      })
      .catch((err) => {
        console.error('Failed to initialize Vite dev middleware:', err);
        throw err;
      });

    app.use(async (req, res, next) => {
      try {
        if (!viteMiddleware) {
          await viteReady;
        }
        if (viteMiddleware) {
          viteMiddleware(req, res, next);
          return;
        }
        next();
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Guishan Island Architecture Lab running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
