const rateLimit = require('express-rate-limit');

const handler = (req, res) => {
  res.status(429).json({
    error: { message: 'terlalu banyak percobaan, coba lagi nanti', code: 'TOO_MANY_REQUESTS' },
  });
};

const make = (windowMs, limit) =>
  rateLimit({ windowMs, limit, standardHeaders: true, legacyHeaders: false, handler });

// 5 percobaan login per menit per IP (anti brute-force)
const loginLimiter = make(60 * 1000, 5);
// 10 pendaftaran per jam per IP (anti spam akun)
const registerLimiter = make(60 * 60 * 1000, 10);
// batas umum untuk seluruh /api: 200 request per menit per IP
const apiLimiter = make(60 * 1000, 200);

module.exports = { loginLimiter, registerLimiter, apiLimiter };
