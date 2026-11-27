const svc = require('../services/laptopService');
const config = require('../config');
const { ok, paginated } = require('../utils/response');
const { relativePath, deleteFile } = require('../utils/upload');

async function list(req, res, next) {
  try {
    const r = await svc.list(req.query);
    paginated(res, 200, r.rows, r.page, r.limit, r.total);
  } catch (err) { next(err); }
}

async function detail(req, res, next) {
  try { ok(res, 200, await svc.detail(req.params.id)); } catch (err) { next(err); }
}

// Kalau validasi gagal SETELAH foto terlanjur tersimpan oleh multer,
// foto itu dihapus lagi supaya tidak jadi file sampah.
async function create(req, res, next) {
  const image = relativePath('laptop', req.file);
  try {
    ok(res, 201, await svc.create(req.body || {}, image));
  } catch (err) {
    deleteFile(config.uploadDir, image);
    next(err);
  }
}

async function update(req, res, next) {
  const image = relativePath('laptop', req.file);
  try {
    ok(res, 200, await svc.update(req.params.id, req.body || {}, image));
  } catch (err) {
    deleteFile(config.uploadDir, image);
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await svc.remove(req.params.id);
    ok(res, 200, { message: 'laptop berhasil dihapus' });
  } catch (err) { next(err); }
}

module.exports = { list, detail, create, update, remove };
