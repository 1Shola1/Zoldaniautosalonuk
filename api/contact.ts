import type {IncomingMessage, ServerResponse} from 'node:http';
import crypto from 'node:crypto';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

const MAX_BODY_BYTES = 50 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+0-9()\s-]{7,24}$/;

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 15;
const rateBuckets = new Map<string, {count: number; resetAt: number}>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, {count: 1, resetAt: now + RATE_WINDOW_MS});
    return true;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req: VercelRequest): Promise<unknown> {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === 'string') {
    try {
      return Promise.resolve(JSON.parse(req.body));
    } catch {
      return Promise.reject(new Error('INVALID_JSON'));
    }
  }
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('BODY_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : null);
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(req: VercelRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, {error: 'Method not allowed.'});
    return;
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.socket?.remoteAddress || 'unknown';

  if (!checkRateLimit(clientIp)) {
    sendJson(res, 429, {
      error: 'Too many enquiries from this connection. Please wait a few minutes and try again.',
    });
    return;
  }

  let parsedBody: unknown;
  try {
    parsedBody = await readJsonBody(req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    sendJson(res, msg === 'BODY_TOO_LARGE' ? 413 : 400, {
      error: msg === 'BODY_TOO_LARGE' ? 'Request payload too large.' : 'Invalid JSON payload.',
    });
    return;
  }

  const body = parsedBody as Record<string, unknown> | null;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    sendJson(res, 400, {error: 'Invalid request payload.'});
    return;
  }

  const name = sanitizeText(body.name, 100);
  const email = sanitizeText(body.email, 160).toLowerCase();
  const phone = sanitizeText(body.phone, 28);
  const message = sanitizeText(body.message, 2000);
  const privacyAccepted = body.privacyAccepted === true;

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) {
    fieldErrors.name = 'Please enter your name.';
  }
  if (!EMAIL_REGEX.test(email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }
  if (phone.length > 0 && !PHONE_REGEX.test(phone)) {
    fieldErrors.phone = 'Please enter a valid phone number or leave it blank.';
  }
  if (message.length < 8) {
    fieldErrors.message = 'Please add a short note about your vehicle or enquiry.';
  }
  if (!privacyAccepted) {
    fieldErrors.agreed = 'Please agree to the Privacy Policy before submitting.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    sendJson(res, 400, {
      error: 'Please check the highlighted fields and try again.',
      fieldErrors,
    });
    return;
  }

  const reference = `ZLD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  sendJson(res, 201, {
    reference,
    receivedAt: new Date().toISOString(),
    message:
      'Thank you for getting in touch. Our Dunfermline studio will review your message and respond shortly.',
  });
}
