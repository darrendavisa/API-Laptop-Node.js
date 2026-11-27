const { InvalidFileTypeError } = require('../utils/upload');

function errorHandler(err, req, res, next) {
  if (err instanceof InvalidFileTypeError) {
    return res.status(400).json({ error: { message: err.message, code: 'BAD_REQUEST' } });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: { message: 'form tidak valid atau file terlalu besar', code: 'BAD_REQUEST' },
    });
  }

  // Error dari Prisma (kode diawali "P")
  if (typeof err.code === 'string' && /^P\d{4}$/.test(err.code)) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: { message: 'data sudah ada (duplikat)', code: 'CONFLICT' } });
    }
    if (err.code === 'P2003') {
      return res.status(409).json({
        error: { message: 'data masih dipakai/terhubung dengan data lain', code: 'CONFLICT' },
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ error: { message: 'data tidak ditemukan', code: 'NOT_FOUND' } });
    }
  }

  // body JSON rusak
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'JSON tidak valid', code: 'BAD_REQUEST' } });
  }

  if (err.status) {
    return res.status(err.status).json({ error: { message: err.message, code: err.code } });
  }

  console.error(err);
  res.status(500).json({ error: { message: 'kesalahan server', code: 'INTERNAL' } });
}

module.exports = { errorHandler };
