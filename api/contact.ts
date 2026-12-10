import { applyCors, readJsonBody, enforceRateLimit, httpError } from './_security.ts';
import type { ApiRequest, ApiResponse } from './_api-types.ts';
import type { HttpError } from './_security.ts';

const TARGET_EMAIL = 'raflyfirmansyah02@gmail.com';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LEN = 100;
const MAX_EMAIL_LEN = 160;
const MAX_MESSAGE_LEN = 4000;
const ALLOWED_FIELDS = new Set(['name', 'email', 'message', '_honeypot']);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!applyCors(req, res)) return;
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ success: false, message: 'Method tidak diizinkan.' });
  }

  try {
    const body = readJsonBody(req, 8192);
    if (Object.keys(body).some((key) => !ALLOWED_FIELDS.has(key))) {
      throw httpError(400, 'Parameter formulir tidak valid.');
    }

    const honeypot = typeof body._honeypot === 'string' ? body._honeypot.trim() : '';
    if (honeypot) {
      return res.status(200).json({ success: true, delivered: false, message: 'Pesan diterima.' });
    }

    const name = typeof body.name === 'string' ? stripHeaderControls(body.name) : '';
    const email = typeof body.email === 'string' ? stripHeaderControls(body.email) : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!name || !email || !message) {
      throw httpError(400, 'Nama, email, dan pesan wajib diisi.');
    }
    if (name.length > MAX_NAME_LEN) {
      throw httpError(400, 'Nama maksimal 100 karakter.');
    }
    if (email.length > MAX_EMAIL_LEN || !EMAIL_PATTERN.test(email)) {
      throw httpError(400, 'Format alamat email tidak valid.');
    }
    if (message.length > MAX_MESSAGE_LEN) {
      throw httpError(400, 'Pesan maksimal 4000 karakter.');
    }

    if (!(await enforceRateLimit(req, res, { scope: 'contact-form', limit: 3, windowMs: 10 * 60 * 1000 }))) {
      return;
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      throw httpError(503, 'Layanan pengiriman email belum terkonfigurasi.');
    }

    const fromAddress = process.env.RESEND_FROM || 'onboarding@resend.dev';
    const subject = `[Portfolio Contact] Pesan baru dari ${name}`;
    const text = [
      'Pesan langsung baru dari portofolio raflyf.vercel.app',
      '',
      `Nama: ${name}`,
      `Email: ${email}`,
      '',
      'Pesan:',
      message,
    ].join('\n');

    const html = [
      '<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:600px;color:#1a1917;line-height:1.6">',
      '<h2 style="margin:0 0 12px;color:#d97757">Pesan Baru dari Portofolio</h2>',
      `<p style="margin:4px 0"><strong>Nama:</strong> ${escapeHtml(name)}</p>`,
      `<p style="margin:4px 0"><strong>Email:</strong> ${escapeHtml(email)}</p>`,
      '<hr style="border:none;border-top:1px solid #e5e0d8;margin:16px 0" />',
      `<div style="white-space:pre-wrap">${escapeHtml(message)}</div>`,
      '</div>',
    ].join('');

    let response: Response;
    try {
      response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: `Portfolio Contact <${fromAddress}>`,
          to: [TARGET_EMAIL],
          reply_to: email,
          subject,
          text,
          html,
        }),
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      throw httpError(503, 'Penyedia email tidak dapat dihubungi saat ini.');
    }

    if (!response.ok) {
      throw httpError(502, 'Penyedia email menolak pengiriman pesan.');
    }

    let data: { id?: unknown } | null = null;
    try {
      data = (await response.json()) as { id?: unknown };
    } catch {
      throw httpError(502, 'Status pengiriman email tidak dapat diverifikasi.');
    }

    if (typeof data?.id !== 'string' || !data.id) {
      throw httpError(502, 'Status pengiriman email tidak dapat diverifikasi.');
    }

    return res.status(200).json({
      success: true,
      delivered: true,
      id: data.id,
      message: 'Pesan berhasil dikirim ke kotak masuk Rafly Firmansyah.',
    });
  } catch (error) {
    const httpErr = error as HttpError;
    const status = [400, 403, 405, 413, 415, 429, 502, 503].includes(httpErr.statusCode) ? httpErr.statusCode : 503;
    return res.status(status).json({
      success: false,
      delivered: false,
      message: httpErr.statusCode ? httpErr.message : 'Layanan kontak tidak tersedia saat ini.',
    });
  }
}
