import type { NextFunction, Request, Response } from 'express';
import zlib from 'node:zlib';

const MIN_COMPRESS_BYTES = 1024;
const COMPRESSIBLE_CONTENT_TYPE = /(json|text|javascript|ecmascript|xml|svg)/i;

/**
 * Lightweight built-in Brotli/Gzip response compression for API JSON & text payloads.
 * Avoids external dependencies while cutting large news payloads by ~75-82%.
 */
export function compressionMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'HEAD') {
    next();
    return;
  }

  const acceptEncoding = String(req.headers['accept-encoding'] || '').toLowerCase();
  const encoding: 'br' | 'gzip' | null = acceptEncoding.includes('br')
    ? 'br'
    : acceptEncoding.includes('gzip')
      ? 'gzip'
      : null;

  if (!encoding) {
    next();
    return;
  }

  const origSend = res.send.bind(res);
  res.send = ((body?: unknown) => {
    if (
      res.headersSent ||
      res.statusCode < 200 ||
      res.statusCode === 204 ||
      res.statusCode === 304 ||
      res.getHeader('Content-Encoding')
    ) {
      return origSend(body as never);
    }

    const buf = Buffer.isBuffer(body)
      ? body
      : typeof body === 'string'
        ? Buffer.from(body, 'utf8')
        : null;

    const contentType = String(res.getHeader('Content-Type') || 'application/json');
    if (!buf || buf.byteLength < MIN_COMPRESS_BYTES || !COMPRESSIBLE_CONTENT_TYPE.test(contentType)) {
      return origSend(body as never);
    }

    const compressed =
      encoding === 'br'
        ? zlib.brotliCompressSync(buf, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
          })
        : zlib.gzipSync(buf, { level: 6 });

    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Content-Encoding', encoding);
    res.setHeader('Content-Length', compressed.byteLength);
    res.removeHeader('ETag');
    return origSend(compressed as never);
  }) as Response['send'];

  next();
}
