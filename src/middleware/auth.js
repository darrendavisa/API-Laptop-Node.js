const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');

const unauthorized = (res, message) =>
  res.status(401).json({ error: { message, code: 'UNAUTHORIZED' } });

// requireAuth: verifikasi JWT (HS256 saja), lalu cek ke database bahwa user
// MASIH ADA dan ambil role TERBARU dari DB. Jadi token milik user yang sudah
// dihapus / diturunkan role-nya langsung tidak berlaku, tidak nunggu 24 jam.
async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header) return unauthorized(res, 'token tidak ditemukan');

  const token = header.slice(0, 7).toLowerCase() === 'bearer ' ? header.slice(7) : header;

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch (err) {
    return unauthorized(res, 'token tidak valid');
  }

  const id = Number(payload.sub);
  if (!Number.isInteger(id) || id <= 0) return unauthorized(res, 'token tidak valid');

  try {
    const user = await userRepository.findAuthById(id);
    if (!user) return unauthorized(res, 'token tidak valid');
    req.userId = user.id_user;
    req.role = user.role;
    next();
  } catch (err) {
    next(err);
  }
}

// requireRole('admin') dipasang SETELAH requireAuth.
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.role)) {
      return res.status(403).json({ error: { message: 'tidak memiliki akses', code: 'FORBIDDEN' } });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
