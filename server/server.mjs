import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'gem-reports.db');
const PORT = Number(process.env.PORT || 3001);

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    certification_number TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    seq INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    draft_json TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_reports_date_cat ON reports(date, category);

  CREATE TABLE IF NOT EXISTS branding (
    id TEXT PRIMARY KEY,
    settings_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

const PREFIX_BY_CATEGORY = {
  diamond: 'DIA',
  gemstone: 'GEM',
  jewelry: 'JWL',
};

function toCompactDate(displayDate) {
  // DD-MM-YYYY -> YYYYMMDD
  const parts = String(displayDate || '').split('-');
  if (parts.length === 3) {
    return `${parts[2]}${parts[1]}${parts[0]}`;
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function formatCertNumber(category, seq, displayDate) {
  const prefix = PREFIX_BY_CATEGORY[category] || 'REP';
  const compact = toCompactDate(displayDate);
  return `${prefix}-${compact}-${String(seq).padStart(3, '0')}`;
}

function parseTrailingSeq(certNumber) {
  const parts = String(certNumber || '').split('-');
  const n = Number(parts[parts.length - 1]);
  return Number.isFinite(n) ? n : 0;
}

function getTodayCounts(date) {
  const rows = db
    .prepare('SELECT category, COUNT(*) as cnt FROM reports WHERE date = ? GROUP BY category')
    .all(date);

  const counts = { total: 0, diamond: 0, gemstone: 0, jewelry: 0 };
  for (const row of rows) {
    if (row.category in counts) {
      counts[row.category] = Number(row.cnt);
      counts.total += Number(row.cnt);
    }
  }
  return counts;
}

function getNextSequences(date) {
  const rows = db
    .prepare('SELECT category, MAX(seq) as max_seq FROM reports WHERE date = ? GROUP BY category')
    .all(date);

  const next = { diamond: 1, gemstone: 1, jewelry: 1 };
  for (const row of rows) {
    if (row.category in next) {
      next[row.category] = Number(row.max_seq || 0) + 1;
    }
  }
  return next;
}

function getRecentReports(limit = 50) {
  const rows = db
    .prepare(
      'SELECT id, certification_number, category, date, created_at, draft_json FROM reports ORDER BY id DESC LIMIT ?',
    )
    .all(limit);

  return rows.map((r) => ({
    id: r.id,
    certificationNumber: r.certification_number,
    category: r.category,
    date: r.date,
    createdAt: r.created_at,
    draft: JSON.parse(r.draft_json),
  }));
}

function getBranding() {
  const row = db.prepare('SELECT settings_json FROM branding WHERE id = ?').get('default');
  return row ? JSON.parse(row.settings_json) : null;
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 25 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function serveStatic(reqPath, res) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('dist/ not built yet. Run npm run build first.');
    return;
  }

  const safePath = path.normalize(reqPath === '/' ? '/index.html' : reqPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(DIST_DIR, safePath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  try {
    if (req.method === 'GET' && url.pathname === '/api/health') {
      sendJson(res, 200, { ok: true, mode: 'shared-sqlite', dbPath: DB_PATH });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/state') {
      const date = url.searchParams.get('date') || '';
      sendJson(res, 200, {
        counts: getTodayCounts(date),
        nextSequences: getNextSequences(date),
        branding: getBranding(),
        recentReports: getRecentReports(50),
      });
      return;
    }

    if (req.method === 'PUT' && url.pathname === '/api/branding') {
      const body = await readBody(req);
      const settings = { id: 'default', ...body };
      db.prepare(
        `INSERT INTO branding (id, settings_json, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at`,
      ).run('default', JSON.stringify(settings), new Date().toISOString());

      sendJson(res, 200, { ok: true, branding: settings });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/reports/reserve-and-save') {
      const body = await readBody(req);
      const draft = body.draft;
      const manualOverride = Boolean(body.manualOverride);

      if (!draft || !draft.category || !draft.date) {
        sendJson(res, 400, { error: 'Invalid report payload' });
        return;
      }

      db.exec('BEGIN IMMEDIATE');
      try {
        let certNo = draft.certificationNumber;
        let seq = parseTrailingSeq(certNo);

        if (!manualOverride) {
          const row = db
            .prepare('SELECT MAX(seq) as max_seq FROM reports WHERE date = ? AND category = ?')
            .get(draft.date, draft.category);
          seq = Number(row?.max_seq || 0) + 1;
          certNo = formatCertNumber(draft.category, seq, draft.date);

          // Safety loop in case a manual cert number already occupies that formatted string
          while (
            db.prepare('SELECT 1 FROM reports WHERE certification_number = ?').get(certNo)
          ) {
            seq += 1;
            certNo = formatCertNumber(draft.category, seq, draft.date);
          }
        } else {
          const existing = db
            .prepare('SELECT 1 FROM reports WHERE certification_number = ?')
            .get(certNo);
          if (existing) {
            db.exec('ROLLBACK');
            sendJson(res, 409, {
              error: `Certification number "${certNo}" already exists. Choose a unique number.`,
            });
            return;
          }
        }

        const savedDraft = { ...draft, certificationNumber: certNo };
        const createdAt = new Date().toISOString();

        const info = db
          .prepare(
            `INSERT INTO reports (certification_number, category, date, seq, created_at, draft_json)
             VALUES (?, ?, ?, ?, ?, ?)`,
          )
          .run(certNo, draft.category, draft.date, seq, createdAt, JSON.stringify(savedDraft));

        db.exec('COMMIT');

        sendJson(res, 200, {
          report: {
            id: Number(info.lastInsertRowid),
            certificationNumber: certNo,
            category: draft.category,
            date: draft.date,
            createdAt,
            draft: savedDraft,
          },
          counts: getTodayCounts(draft.date),
          nextSequences: getNextSequences(draft.date),
          recentReports: getRecentReports(50),
        });
      } catch (err) {
        try {
          db.exec('ROLLBACK');
        } catch {
          // ignore rollback error
        }
        throw err;
      }
      return;
    }

    serveStatic(url.pathname, res);
  } catch (err) {
    console.error('Server error:', err);
    sendJson(res, 500, { error: err?.message || 'Internal server error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\nGem Report Studio Shared Server running on:`);
  console.log(`  Local:   http://localhost:${PORT}`);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`  Network: http://${net.address}:${PORT}`);
      }
    }
  }
  console.log(`  SQLite:  ${DB_PATH}\n`);
});
