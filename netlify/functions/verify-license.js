/**
 * Netlify Function (v2 Web Request/Response API): POST /api/verify-license
 * Routed via netlify.toml (/api/* -> /.netlify/functions/:splat).
 * Verifies a StatReel Pro license key against Dodo Payments, Polar.sh,
 * or optional server-side STATIC_PRO_KEYS without exposing secrets to the browser.
 */

const DODO_LIVE_URL = 'https://live.dodopayments.com/licenses/validate';
const DODO_TEST_URL = 'https://test.dodopayments.com/licenses/validate';
const POLAR_LIVE_URL = 'https://api.polar.sh/v1/customer-portal/license-keys/validate';
const POLAR_SANDBOX_URL = 'https://sandbox-api.polar.sh/v1/customer-portal/license-keys/validate';

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function getEnv(name) {
  if (typeof globalThis.Netlify !== 'undefined' && globalThis.Netlify?.env?.get) {
    return globalThis.Netlify.env.get(name) || '';
  }
  return (typeof process !== 'undefined' && process.env && process.env[name]) || '';
}

function parseStaticKeys() {
  const raw = getEnv('STATIC_PRO_KEYS');
  return new Set(
    raw
      .split(',')
      .map((k) => k.trim().toUpperCase())
      .filter(Boolean)
  );
}

async function verifyWithDodo(key) {
  const endpoint = getEnv('DODO_ENV') === 'test' ? DODO_TEST_URL : DODO_LIVE_URL;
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
  const orgId = getEnv('POLAR_ORGANIZATION_ID').trim();
  if (!orgId) {
    return {
      valid: false,
      statusCode: 503,
      error: 'License verification is not configured on the server yet.',
    };
  }

  const endpoint = getEnv('POLAR_ENV') === 'sandbox' ? POLAR_SANDBOX_URL : POLAR_LIVE_URL;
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

export default async function handler(req) {
  if (req.method !== 'POST') {
    return jsonResponse({ valid: false, error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ valid: false, error: 'Invalid JSON payload.' }, 400);
  }

  const rawKey = typeof body?.key === 'string' ? body.key.trim() : '';
  if (!rawKey || rawKey.length > 160) {
    return jsonResponse({ valid: false, error: 'Enter a valid license key.' }, 400);
  }

  // 1. Optional server-side manual/VIP keys
  const staticKeys = parseStaticKeys();
  if (staticKeys.has(rawKey.toUpperCase())) {
    return jsonResponse(
      {
        valid: true,
        plan: 'founding_pass',
        licenseKey: rawKey.toUpperCase(),
      },
      200
    );
  }

  // 2. Merchant-of-Record live license validation
  const provider = getEnv('LICENSE_PROVIDER').trim().toLowerCase();

  try {
    if (provider === 'dodo') {
      const result = await verifyWithDodo(rawKey);
      return jsonResponse(result, result.valid ? 200 : result.statusCode || 401);
    }

    if (provider === 'polar') {
      const result = await verifyWithPolar(rawKey);
      return jsonResponse(result, result.valid ? 200 : result.statusCode || 401);
    }

    return jsonResponse(
      {
        valid: false,
        error: 'License verification service is not configured yet. Please contact support.',
      },
      503
    );
  } catch {
    return jsonResponse(
      {
        valid: false,
        error: 'Unable to reach license verification service. Please try again shortly.',
      },
      502
    );
  }
}
