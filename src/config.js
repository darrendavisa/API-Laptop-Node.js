require('dotenv').config();

function getOrDefault(key, def) {
  const v = process.env[key];
  return v && v !== '' ? v : def;
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET wajib diisi di .env dan minimal 32 karakter (pakai string acak panjang)');
}

module.exports = {
  jwtSecret: process.env.JWT_SECRET,
  port: getOrDefault('PORT', '8182'),
  uploadDir: getOrDefault('UPLOAD_DIR', './uploads'),
  corsOrigin: getOrDefault('CORS_ORIGIN', ''), // contoh: https://frontend-lo.com (pisahkan koma)
  isProd: process.env.NODE_ENV === 'production',
};
