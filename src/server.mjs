import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as engine from './engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const PORT = Number(process.env.PORT || 4207);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
};

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 4 * 1024 * 1024) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { reject(new Error('Invalid JSON payload')); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost:' + PORT);
    const pathname = url.pathname;
    if (pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, mode: process.env.AI_API_KEY ? 'external-ready' : 'local-demo' });
    }
    
        if (pathname === '/api/schema' && req.method === 'GET') return sendJson(res, 200, { schema: engine.SCHEMA, rowCount: engine.ROWS.length });
        if (pathname === '/api/query' && req.method === 'POST') { const b = await readBody(req); return sendJson(res, 200, engine.nlToSql(b.question)); }
      

    // Static assets
    const target = pathname === '/' ? '/index.html' : pathname;
    const safePath = path.normalize(path.join(PUBLIC_DIR, target));
    if (!safePath.startsWith(PUBLIC_DIR)) return sendJson(res, 403, { error: 'Forbidden' });
    if (fs.existsSync(safePath) && fs.statSync(safePath).isFile()) {
      const ext = path.extname(safePath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      return fs.createReadStream(safePath).pipe(res);
    }
    return sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    return sendJson(res, 400, { error: err?.message || 'Request failed' });
  }
});

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => console.log('Running at http://localhost:' + PORT));
}

export { server };
