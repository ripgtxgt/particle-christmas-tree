import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT) || 8080;
const HOST = '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.task': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.wasm']);

function detectVisitorCountry(req) {
  const candidates = [
    req.headers['x-appengine-country'],
    req.headers['cf-ipcountry'],
    req.headers['x-country-code'],
    req.headers['x-client-geo-location']
  ];
  for (const raw of candidates) {
    if (typeof raw === 'string' && raw.trim()) {
      const code = raw.trim().split(',')[0].trim().slice(0, 2).toUpperCase();
      if (/^[A-Z]{2}$/.test(code) && code !== 'ZZ' && code !== 'XX') {
        return code;
      }
    }
  }
  return '';
}

const indexHtmlPath = path.join(DIST_DIR, 'index.html');
const cachedIndexHtml = fs.existsSync(indexHtmlPath)
  ? fs.readFileSync(indexHtmlPath, 'utf8')
  : null;

const server = http.createServer((req, res) => {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(reqUrl.pathname);

  if (pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end('{"ok":true}');
    return;
  }

  // Zero-flicker synchronous visitor GeoIP injection (HK/MO -> Cantonese, TW -> Traditional, default -> Simplified)
  if (pathname === '/geo.js') {
    const country = detectVisitorCountry(req);
    const body = `window.__XMAS_GEO__=${JSON.stringify({ country })};`;
    res.writeHead(200, {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(method === 'HEAD' ? undefined : body);
    return;
  }

  // Serve index.html with dynamic absolute og:image URL matching the active .cloud.run domain
  if (pathname === '/' || pathname === '/index.html') {
    const htmlTemplate =
      cachedIndexHtml ||
      (fs.existsSync(indexHtmlPath) ? fs.readFileSync(indexHtmlPath, 'utf8') : null);
    if (!htmlTemplate) {
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Build output missing. Run `npm run build` first.');
      return;
    }
    const proto = (req.headers['x-forwarded-proto'] || 'https').toString().split(',')[0].trim();
    const host = req.headers['x-forwarded-host'] || req.headers.host || '';
    const html = host
      ? htmlTemplate.replace(
          'https://yaoflow.com/xmas/og-cover.png',
          `${proto}://${host}/og-cover.png`
        )
      : htmlTemplate;

    const acceptEnc = (req.headers['accept-encoding'] || '').toString();
    const headers = {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache'
    };
    if (method !== 'HEAD' && acceptEnc.includes('gzip')) {
      headers['Content-Encoding'] = 'gzip';
      res.writeHead(200, headers);
      res.end(zlib.gzipSync(Buffer.from(html, 'utf8')));
      return;
    }
    res.writeHead(200, headers);
    res.end(method === 'HEAD' ? undefined : html);
    return;
  }

  // Static file resolution with path traversal protection
  const safeRel = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '').replace(/^[/\\]+/, '');
  const filePath = path.join(DIST_DIR, safeRel);
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end();
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isImmutable =
      pathname.startsWith('/assets/') ||
      pathname.startsWith('/wasm/') ||
      pathname.startsWith('/models/');
    const cacheControl = isImmutable ? 'public, max-age=31536000, immutable' : 'public, max-age=3600';

    const acceptEnc = (req.headers['accept-encoding'] || '').toString();
    const canGzip = COMPRESSIBLE_EXTS.has(ext) && acceptEnc.includes('gzip');

    const headers = {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      Vary: 'Accept-Encoding'
    };

    if (method === 'HEAD') {
      if (!canGzip) headers['Content-Length'] = stat.size;
      res.writeHead(200, headers);
      res.end();
      return;
    }

    const rawStream = fs.createReadStream(filePath);
    rawStream.on('error', () => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });

    if (canGzip) {
      headers['Content-Encoding'] = 'gzip';
      res.writeHead(200, headers);
      rawStream.pipe(zlib.createGzip({ level: zlib.constants.Z_BEST_SPEED })).pipe(res);
    } else {
      headers['Content-Length'] = stat.size;
      res.writeHead(200, headers);
      rawStream.pipe(res);
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Particle Christmas Tree listening on http://${HOST}:${PORT}`);
});
