/**
 * ETIMS 2027 — Zero-Dependency Offline Node.js Launcher
 * 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies
 * Host: Netaji Subhas Institute of Technology (NSIT), Bihta, Patna – 801106, Bihar
 * Notice Reference: NSIT/DO/NOT/128/26
 *
 * Requirements: Node.js 16+ (Zero external npm dependencies required)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const DEFAULT_PORT = parseInt(process.env.PORT || '3000', 10);
const MAX_PORT_ATTEMPTS = 10;
const AUTO_OPEN = !process.argv.includes('--no-open');

// Locate static export output directory
function findStaticDir() {
  const candidates = [
    path.resolve(__dirname, '..', 'frontend', 'out'),
    path.resolve(__dirname, 'out'),
    path.resolve(__dirname, '..', 'out')
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.existsSync(path.join(candidate, 'index.html'))) {
      return candidate;
    }
  }

  // Fallback to primary expected path
  return candidates[0];
}

const STATIC_DIR = findStaticDir();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.ics': 'text/calendar; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
  '.map': 'application/json; charset=utf-8'
};

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

function serve404(res) {
  const file404 = path.join(STATIC_DIR, '404.html');
  if (fs.existsSync(file404)) {
    const content = fs.readFileSync(file404);
    res.writeHead(404, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': content.length,
      'Cache-Control': 'no-cache'
    });
    res.end(content);
  } else {
    const fallback = '<!DOCTYPE html><html><head><title>404 Not Found</title></head><body style="font-family:sans-serif;text-align:center;padding:50px;"><h1>404 — Page Not Found</h1><p>ETIMS 2027 Conference</p><a href="/">Return Home</a></body></html>';
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(fallback);
  }
}

function handleRequest(req, res) {
  // Only allow GET and HEAD methods
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain' });
    res.end('Method Not Allowed');
    return;
  }

  // Parse path
  let parsedUrl;
  try {
    parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  } catch (err) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Bad Request');
    return;
  }

  let pathname = decodeURIComponent(parsedUrl.pathname);

  // Normalize and resolve path
  let targetPath = path.join(STATIC_DIR, pathname);

  // Security guard against path traversal attacks
  const normalizedTarget = path.normalize(targetPath);
  if (!normalizedTarget.startsWith(STATIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  // Resolution order:
  // 1. Direct file match
  // 2. Directory with index.html
  // 3. Clean URL with .html extension
  // 4. Clean URL with /index.html
  let fileToServe = null;

  try {
    if (fs.existsSync(normalizedTarget)) {
      const stats = fs.statSync(normalizedTarget);
      if (stats.isDirectory()) {
        const indexPath = path.join(normalizedTarget, 'index.html');
        if (fs.existsSync(indexPath)) {
          fileToServe = indexPath;
        }
      } else {
        fileToServe = normalizedTarget;
      }
    } else {
      const htmlCandidate = normalizedTarget + '.html';
      const dirIndexCandidate = path.join(normalizedTarget, 'index.html');
      if (fs.existsSync(htmlCandidate)) {
        fileToServe = htmlCandidate;
      } else if (fs.existsSync(dirIndexCandidate)) {
        fileToServe = dirIndexCandidate;
      }
    }
  } catch (err) {
    serve404(res);
    return;
  }

  if (!fileToServe || !fs.existsSync(fileToServe)) {
    serve404(res);
    return;
  }

  try {
    const stats = fs.statSync(fileToServe);
    const contentType = getContentType(fileToServe);
    const isImmutable = fileToServe.includes(path.sep + '_next' + path.sep + 'static' + path.sep);

    const headers = {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Last-Modified': stats.mtime.toUTCString(),
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN'
    };

    if (isImmutable) {
      headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    } else {
      headers['Cache-Control'] = 'no-cache';
    }

    // Handle If-Modified-Since
    const clientModifiedSince = req.headers['if-modified-since'];
    if (clientModifiedSince && new Date(clientModifiedSince) >= stats.mtime) {
      res.writeHead(304, headers);
      res.end();
      return;
    }

    res.writeHead(200, headers);

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const readStream = fs.createReadStream(fileToServe);
    readStream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error');
      }
    });
    readStream.pipe(res);
  } catch (err) {
    serve404(res);
  }
}

function openBrowser(url) {
  const startCmd = process.platform === 'darwin'
    ? `open "${url}"`
    : process.platform === 'win32'
    ? `start "" "${url}"`
    : `xdg-open "${url}"`;

  exec(startCmd, () => {
    // Ignore errors opening browser
  });
}

function printBanner(port) {
  const url = `http://localhost:${port}`;
  console.log('\n================================================================');
  console.log('   ETIMS 2027 CONFERENCE PLATFORM — OFFLINE LAUNCHER');
  console.log('   1st National Conference on Emerging Technologies, Innovation');
  console.log('   and Multidisciplinary Studies (23–24 July 2027)');
  console.log('   Netaji Subhas Institute of Technology (NSIT), Bihta, Patna');
  console.log('   Notice Reference: NSIT/DO/NOT/128/26');
  console.log('================================================================');
  console.log(`\n  * Website URL:      ${url}`);
  console.log(`  * Serving Files:    ${STATIC_DIR}`);
  console.log(`  * Mode:             100% Offline Static Export`);
  console.log(`  * Local Chatbot:    Active (Embedded Brochure Knowledge)`);
  console.log(`  * Mock PhonePe:     Active (Simulated UPI & NetBanking)`);
  console.log(`  * QR Scanner:       Active (HTML5 Camera & Check-in Engine)`);
  console.log('\n----------------------------------------------------------------');
  console.log('  STAFF ADMIN DEMO ACCOUNTS (Password: Etims@2027)');
  console.log('  ------------------------------------------------');
  console.log('  - Super Admin:             admin@etims2027.nsiterp.in');
  console.log('  - Conference Admin:        convenor@etims2027.nsiterp.in');
  console.log('  - Paper Coordinator:       papers@etims2027.nsiterp.in');
  console.log('  - Registration Admin:      reg@etims2027.nsiterp.in');
  console.log('  - Content Editor:          editor@etims2027.nsiterp.in');
  console.log('  - Volunteer Coordinator:   volunteer@etims2027.nsiterp.in');
  console.log('\n  DELEGATE PORTAL:');
  console.log(`  - Login / Sign Up:         ${url}/delegate/login`);
  console.log('  - On-Screen Demo OTP:      Click "Send OTP" -> Code appears on screen');
  console.log('================================================================');
  console.log('  Press Ctrl + C in this terminal window to stop the server.\n');
}

function startServer(port, attemptsLeft) {
  if (attemptsLeft <= 0) {
    console.error(`Error: Could not bind to any port between ${DEFAULT_PORT} and ${DEFAULT_PORT + MAX_PORT_ATTEMPTS - 1}.`);
    process.exit(1);
  }

  const server = http.createServer(handleRequest);

  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is currently in use. Trying port ${port + 1}...`);
      startServer(port + 1, attemptsLeft - 1);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });

  server.once('listening', () => {
    printBanner(port);
    if (AUTO_OPEN) {
      setTimeout(() => {
        openBrowser(`http://localhost:${port}`);
      }, 500);
    }
  });

  server.listen(port);
}

// Check static directory exists
if (!fs.existsSync(STATIC_DIR)) {
  console.error(`\nError: Static export directory not found at:\n  ${STATIC_DIR}`);
  console.error('\nPlease run "npm run build" inside the frontend directory first.');
  process.exit(1);
}

startServer(DEFAULT_PORT, MAX_PORT_ATTEMPTS);
