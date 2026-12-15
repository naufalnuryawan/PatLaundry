import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'lk_token';

function getSecret() {
  return process.env.JWT_SECRET || 'patlaundry-dev-secret-key-change-in-production';
}

export function signToken(payload) {
  return jwt.sign(payload, getSecret(), { expiresIn: '7d' });
}

export function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

export function getTokenFromRequest(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  const rawCookie = req.headers.cookie;
  if (!rawCookie) return null;
  for (const part of rawCookie.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === AUTH_COOKIE_NAME) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

function getCookieOptions() {
  const isProdHttps = process.env.VERCEL === '1' || process.env.COOKIE_SECURE === 'true';
  const hasRemoteCors = (process.env.CORS_ORIGIN || '')
    .split(',')
    .some((o) => o.trim().startsWith('https://'));
  const sameSite =
    process.env.COOKIE_SAME_SITE || (isProdHttps && hasRemoteCors ? 'none' : 'lax');

  return {
    httpOnly: true,
    sameSite,
    secure: sameSite === 'none' ? true : isProdHttps,
    path: '/',
  };
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions());
}

export function requireAuth(req, res, next) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return res.status(401).json({ message: 'Autentikasi diperlukan.' });
  }
  try {
    req.user = verifyToken(token);
    return next();
  } catch {
    return res.status(401).json({ message: 'Sesi tidak valid atau telah berakhir.' });
  }
}

export function requireAdmin(req, res, next) {
  return requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Akses khusus admin.' });
    }
    return next();
  });
}
