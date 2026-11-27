const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./docs/openapi');

const config = require('./config');
const { requireAuth, requireRole } = require('./middleware/auth');
const { loginLimiter, registerLimiter, apiLimiter } = require('./middleware/rateLimit');
const { errorHandler } = require('./middleware/errorHandler');
const { uploadSingle, verifyImage } = require('./utils/upload');

const authHandler = require('./handlers/authHandler');
const brandHandler = require('./handlers/brandHandler');
const laptopHandler = require('./handlers/laptopHandler');
const cabangHandler = require('./handlers/cabangHandler');
const pelayanHandler = require('./handlers/pelayanHandler');
const transactionHandler = require('./handlers/transactionHandler');

const app = express();
const admin = [requireAuth, requireRole('admin')];

app.disable('x-powered-by'); // jangan bocorkan "Express" ke penyerang

// CORS: kalau CORS_ORIGIN diisi, hanya origin itu yang boleh; kosong = semua (dev)
const origins = config.corsOrigin ? config.corsOrigin.split(',').map((o) => o.trim()) : null;
app.use(cors(origins ? { origin: origins } : {}));

// header keamanan dasar
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.use(express.json({ limit: '100kb' }));
app.use('/api', apiLimiter);

// dokumentasi Swagger (dimatikan di production: jangan kasih peta API ke orang asing)
if (!config.isProd) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));
}

// auth
app.post('/api/auth/register', registerLimiter, authHandler.register);
app.post('/api/auth/login', loginLimiter, authHandler.login);

// profile (butuh login)
app.get('/api/profile', requireAuth, authHandler.profile);
app.put('/api/profile', requireAuth, authHandler.updateProfile);
app.put('/api/profile/password', requireAuth, authHandler.updatePassword);

// brand (baca: publik, tulis: admin)
app.get('/api/brands', brandHandler.list);
app.get('/api/brands/:id', brandHandler.detail);
app.post('/api/brands', ...admin, brandHandler.create);
app.put('/api/brands/:id', ...admin, brandHandler.update);
app.delete('/api/brands/:id', ...admin, brandHandler.remove);

// laptop (baca: publik, tulis: admin; foto lewat multipart field "image")
app.get('/api/laptops', laptopHandler.list);
app.get('/api/laptops/:id', laptopHandler.detail);
app.post('/api/laptops', ...admin, uploadSingle('laptop', 'image'), verifyImage, laptopHandler.create);
app.put('/api/laptops/:id', ...admin, uploadSingle('laptop', 'image'), verifyImage, laptopHandler.update);
app.delete('/api/laptops/:id', ...admin, laptopHandler.remove);

// cabang / toko (baca: publik, tulis: admin)
app.get('/api/cabang', cabangHandler.list);
app.get('/api/cabang/:id', cabangHandler.detail);
app.post('/api/cabang', ...admin, cabangHandler.create);
app.put('/api/cabang/:id', ...admin, cabangHandler.update);
app.delete('/api/cabang/:id', ...admin, cabangHandler.remove);

// pelayan (semua: admin)
app.get('/api/pelayan', ...admin, pelayanHandler.list);
app.get('/api/pelayan/:id', ...admin, pelayanHandler.detail);
app.post('/api/pelayan', ...admin, pelayanHandler.create);
app.put('/api/pelayan/:id', ...admin, pelayanHandler.update);
app.delete('/api/pelayan/:id', ...admin, pelayanHandler.remove);

// transaksi (log: hanya buat & baca, tidak ada edit/hapus)
app.post('/api/transactions', requireAuth, transactionHandler.create);
app.get('/api/transactions', requireAuth, transactionHandler.list);
app.get('/api/transactions/:id', requireAuth, transactionHandler.detail);

// static file untuk foto yang sudah diupload
app.use('/uploads', express.static(path.resolve(config.uploadDir)));

app.get('/healthz', (req, res) => res.sendStatus(200));

// errorHandler WAJIB paling terakhir
app.use(errorHandler);

module.exports = app;
