/**
 * Vercel Serverless Function: POST /api/verify-license
 * Verifies a StatReel Pro license key against Dodo Payments, Polar.sh,
 * or optional server-side STATIC_PRO_KEYS without exposing secrets to the browser.
 */

const DODO_LIVE_URL = 'https://live.dodopayments.com/licenses/validate';
const DODO_TEST_URL = 'https://test.dodopayments.com/licenses/validate';
const POLAR_LIVE_URL = 'https://api.polar.sh/v1/customer-portal/license-keys/validate';
const POLAR_SANDBOX_URL = 'https://sandbox-api.polar.sh/v1/customer-portal/license-keys/validate';

function parseStaticKeys() {
  const raw = process.env.STATIC_PRO_KEYS || '';
  return new Set(
    raw
      .split(',')
      .map((k) => k.trim().toUpperCase())
      .filter(Boolean)
  );
}

async function verifyWithDodo(key) {
  const endpoint = process.env.DODO_ENV === 'test' ? DODO_TEST_URL : DODO_LIVE_URL;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ license_key: key }),
  });

  if (!response.ok) {
    return { valid: false, error: 'License key not recognized or inactive.' };
  }

  const data = await response.json().catch(() => ({}));
  if (data && data.valid === true) {
    return {
      valid: true,
      plan: 'founding_pass',
      licenseKey: key,
    };
  }
  return { valid: false, error: 'License key is invalid, expired, or revoked.' };
}

async function verifyWithPolar(key) {
  const orgId = (process.env.POLAR_ORGANIZATION_ID || '').trim();
  if (!orgId) {
    return {
      valid: false,
      statusCode: 503,
      error: 'License verification is not configured on the server yet.',
    };
  }

  const endpoint = process.env.POLAR_ENV === 'sandbox' ? POLAR_SANDBOX_URL : POLAR_LIVE_URL;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      key,
      organization_id: orgId,
    }),
  });

  if (!response.ok) {
    return { valid: false, error: 'License key not recognized or inactive.' };
  }

  const data = await response.json().catch(() => ({}));
  const isGranted = data && data.status === 'granted';
  const isExpired = data && data.expires_at ? Date.parse(data.expires_at) < Date.now() : false;

  if (isGranted && !isExpired) {
    return {
      valid: true,
      plan: 'founding_pass',
      licenseKey: data.display_key || key,
    };
  }

  return { valid: false, error: 'License key is expired or revoked.' };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ valid: false, error: 'Method not allowed.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ valid: false, error: 'Invalid JSON payload.' });
    }
  }

  const rawKey = typeof body?.key === 'string' ? body.key.trim() : '';
  if (!rawKey || rawKey.length > 160) {
    return res.status(400).json({ valid: false, error: 'Enter a valid license key.' });
  }

  // 1. Optional server-side manual/VIP keys (stored strictly in server env)
  const staticKeys = parseStaticKeys();
  if (staticKeys.has(rawKey.toUpperCase())) {
    return res.status(200).json({
      valid: true,
      plan: 'founding_pass',
      licenseKey: rawKey.toUpperCase(),
    });
  }

  // 2. Merchant-of-Record live license validation
  const provider = (process.env.LICENSE_PROVIDER || '').trim().toLowerCase();

  try {
    if (provider === 'dodo') {
      const result = await verifyWithDodo(rawKey);
      return res.status(result.valid ? 200 : result.statusCode || 401).json(result);
    }

    if (provider === 'polar') {
      const result = await verifyWithPolar(rawKey);
      return res.status(result.valid ? 200 : result.statusCode || 401).json(result);
    }

    return res.status(503).json({
      valid: false,
      error: 'License verification service is not configured yet. Please contact support.',
    });
  } catch {
    return res.status(502).json({
      valid: false,
      error: 'Unable to reach license verification service. Please try again shortly.',
    });
  }
}
