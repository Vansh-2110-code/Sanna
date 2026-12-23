const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const db = require('./db-engine');

const PORT = process.env.PORT || 3000;

// Security: Generate a secret key on server start for token signing
const SERVER_SECRET = crypto.randomBytes(32).toString('hex');

// In-memory token store & rate limiter
const activeTokens = new Map(); // token -> { createdAt, expiresAt }
const failedAttempts = new Map(); // ip -> { count, lockUntil }

// Default Admin Password Hash (PBKDF2 salt + hash of 'sanna2026')
const ADMIN_SALT = 'sanna_security_salt_2026';
const ADMIN_HASH = crypto.pbkdf2Sync('sanna2026', ADMIN_SALT, 10000, 64, 'sha512').toString('hex');

function verifyPassword(password) {
  if (!password) return false;
  const hash = crypto.pbkdf2Sync(password, ADMIN_SALT, 10000, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(ADMIN_HASH));
}

function generateToken() {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  activeTokens.set(token, {
    createdAt: now,
    expiresAt: now + 24 * 60 * 60 * 1000 // 24 hours validity
  });
  return token;
}

function isValidToken(token) {
  if (!token) return false;
  const session = activeTokens.get(token);
  if (!session) return false;
  if (Date.now() > session.expiresAt) {
    activeTokens.delete(token);
    return false;
  }
  return true;
}

function getClientIP(req) {
  return req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip) {
  const record = failedAttempts.get(ip);
  if (!record) return false;
  if (record.lockUntil && Date.now() < record.lockUntil) {
    return true;
  }
  if (record.lockUntil && Date.now() >= record.lockUntil) {
    failedAttempts.delete(ip);
    return false;
  }
  return false;
}

function recordFailedLogin(ip) {
  const record = failedAttempts.get(ip) || { count: 0, lockUntil: 0 };
  record.count += 1;
  if (record.count >= 5) {
    record.lockUntil = Date.now() + 15 * 60 * 1000; // Lock out IP for 15 minutes
  }
  failedAttempts.set(ip, record);
}

function clearFailedLogin(ip) {
  failedAttempts.delete(ip);
}

function isAuthorized(req) {
  const authHeader = req.headers['authorization'] || req.headers['x-auth-token'];
  if (!authHeader) return false;
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  return isValidToken(token);
}

// Content Types Map
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.webp': 'image/webp'
};

function serveStaticFile(req, res) {
  let urlPath = req.url.split('?')[0]; // strip query parameters
  try {
    urlPath = decodeURIComponent(urlPath);
  } catch (e) {}
  
  if (urlPath === '/') {
    urlPath = '/index.html';
  }

  let filePath = path.join(__dirname, urlPath);
  let resolvedPath = null;

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    resolvedPath = filePath;
  } else if (fs.existsSync(filePath + '.html') && fs.statSync(filePath + '.html').isFile()) {
    resolvedPath = filePath + '.html';
  } else {
    const dirIndex = path.join(filePath, 'index.html');
    if (fs.existsSync(dirIndex) && fs.statSync(dirIndex).isFile()) {
      resolvedPath = dirIndex;
    }
  }

  if (!resolvedPath) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>404 Not Found</h1><p>The requested resource could not be found.</p>');
    return;
  }

  const ext = path.extname(resolvedPath);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(resolvedPath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`Internal Server Error: ${err.code}`);
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    }
  });
}

const server = http.createServer((req, res) => {
  // Security Headers for CORS and Hardened API Security
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Auth-Token');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = req.url.split('?')[0];

  // POST /api/login — Hardened Authentication with Rate Limiting
  if (parsedUrl === '/api/login' && req.method === 'POST') {
    const ip = getClientIP(req);
    if (isRateLimited(ip)) {
      res.writeHead(429, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Too many failed attempts. Please try again in 15 minutes.' }));
      return;
    }

    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        if (verifyPassword(payload.password)) {
          clearFailedLogin(ip);
          const token = generateToken();
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true, token: token, message: 'Authentication successful.' }));
        } else {
          recordFailedLogin(ip);
          res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Invalid password. Access denied.' }));
        }
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Bad Request: Malformed JSON payload.' }));
      }
    });
    return;
  }

  // POST /api/inquiry — Public Lead / Website Proposal Submission
  if (parsedUrl === '/api/inquiry' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 32768) {
        res.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Payload too large' }));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        if (!payload.name || !payload.email) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Name and email are required.' }));
          return;
        }
        const inquiriesFile = path.join(__dirname, 'data', 'inquiries.json');
        let list = [];
        if (fs.existsSync(inquiriesFile)) {
          try { list = JSON.parse(fs.readFileSync(inquiriesFile, 'utf-8')); } catch (e) {}
          if (!Array.isArray(list)) list = [];
        }
        const entry = {
          id: crypto.randomBytes(6).toString('hex'),
          source: String(payload.source || 'website').slice(0, 64),
          name: String(payload.name || '').slice(0, 120),
          company: String(payload.company || '').slice(0, 120),
          phone: String(payload.phone || '').slice(0, 40),
          email: String(payload.email || '').slice(0, 120),
          projectType: String(payload.projectType || '').slice(0, 120),
          notes: String(payload.notes || '').slice(0, 1000),
          createdAt: new Date().toISOString()
        };
        list.unshift(entry);
        fs.writeFileSync(inquiriesFile, JSON.stringify(list, null, 2), 'utf-8');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, id: entry.id }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
      }
    });
    return;
  }

  // GET /api/all-data — Public Read-Only Endpoint for Frontends
  if (parsedUrl === '/api/all-data' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(db.getAll()));
    return;
  }

  // Single Item REST API: /api/db/:table and /api/db/:table/:id
  if (parsedUrl.startsWith('/api/db/')) {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const parts = parsedUrl.replace('/api/db/', '').split('/');
        const tableMap = {
          'blogs': 'blogs',
          'case-studies': 'caseStudies',
          'caseStudies': 'caseStudies',
          'portfolio': 'portfolio',
          'testimonials': 'testimonials',
          'seo': 'seo',
          'pricing': 'pricing'
        };
        const table = tableMap[parts[0]];
        if (!table) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Invalid table name.' }));
          return;
        }
        const id = parts[1] || null;

        // GET requests remain public for frontend reading
        if (req.method === 'GET') {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify(db.getTable(table)));
          return;
        }

        // WRITE requests (POST, PUT, DELETE) REQUIRE VALID BEARER TOKEN
        if (!isAuthorized(req)) {
          res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Unauthorized: Valid bearer token required for write operations.' }));
          return;
        }

        const payload = JSON.parse(body || '{}');

        if (req.method === 'POST') {
          const item = payload.item || payload;
          const created = db.insertItem(table, item);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true, item: created }));
          return;
        }

        if (req.method === 'PUT' && id) {
          const updated = db.updateItem(table, id, payload.item || payload);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true, item: updated }));
          return;
        }

        if (req.method === 'DELETE' && id) {
          db.deleteItem(table, id);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true }));
          return;
        }

        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Invalid API operation' }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Internal Server Error: ' + err.message }));
      }
    });
    return;
  }

  // Bulk POST endpoint to update CMS data (Requires Bearer Token)
  if (parsedUrl === '/api/cms' && req.method === 'POST') {
    if (!isAuthorized(req)) {
      res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Unauthorized: Valid bearer token required.' }));
      return;
    }

    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        const { key, data } = payload;
        if (!key || data === undefined) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Bad Request: Missing key or data' }));
          return;
        }

        const keyMap = {
          'sanna_cms_seo': 'seo',
          'sanna_cms_blogs': 'blogs',
          'sanna_cms_testimonials': 'testimonials',
          'sanna_cms_case_studies': 'caseStudies',
          'sanna_cms_portfolio': 'portfolio',
          'sanna_cms_pricing': 'pricing'
        };

        const targetKey = keyMap[key];
        if (!targetKey) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'Invalid CMS key.' }));
          return;
        }
        db.setTable(targetKey, data);

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, message: `Successfully updated ${targetKey} in server database.` }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Internal Server Error: ' + err.message }));
      }
    });
    return;
  }

  // Default fallback: Serve file statically
  serveStaticFile(req, res);
});

server.listen(PORT, () => {
  console.log(`Sanna Innovations secure server listening on http://localhost:${PORT}`);
});
