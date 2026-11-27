const repo = require('../repositories/laptopRepository');
const brandRepo = require('../repositories/brandRepository');
const config = require('../config');
const { NotFoundError } = require('../errors');
const { deleteFile } = require('../utils/upload');
const { requireString, optionalString, toId, toInt, parsePagination } = require('../utils/validate');

const SORTABLE = new Set(['id_laptop', 'name_laptop', 'price_laptop', 'stok', 'create_at']);

function toDto(l) {
  return { ...l, image_url: l.image ? `/uploads/${l.image}` : null };
}

async function ensureBrand(brand_id) {
  if (!(await brandRepo.findById(brand_id))) throw new NotFoundError('brand tidak ditemukan');
}

async function list(query) {
  const { page, limit, skip } = parsePagination(query);
  const where = {};
  if (query.q) where.name_laptop = { contains: String(query.q), mode: 'insensitive' };
  if (query.brand_id) where.brand_id = toId(query.brand_id, 'brand_id');
  if (query.min_price || query.max_price) {
    where.price_laptop = {};
    if (query.min_price) where.price_laptop.gte = toInt(query.min_price, 'min_price');
    if (query.max_price) where.price_laptop.lte = toInt(query.max_price, 'max_price');
  }
  const sort = SORTABLE.has(query.sort) ? query.sort : 'id_laptop';
  const dir = query.order === 'desc' ? 'desc' : 'asc';

  const { rows, total } = await repo.list({ skip, take: limit, where, orderBy: { [sort]: dir } });
  return { rows: rows.map(toDto), page, limit, total };
}

async function detail(id) {
  const l = await repo.findById(toId(id));
  if (!l) throw new NotFoundError('laptop tidak ditemukan');
  return toDto(l);
}

async function create(body, image) {
  const brand_id = toId(body.brand_id, 'brand_id');
  await ensureBrand(brand_id);
  const data = {
    brand_id,
    name_laptop: requireString(body.name_laptop, 'name_laptop', 150),
    price_laptop: toInt(body.price_laptop, 'price_laptop'),
    stok: toInt(body.stok, 'stok'),
    spek: optionalString(body.spek, 'spek', 5000),
    image: image || null,
  };
  return toDto(await repo.create(data));
}

// update parsial: hanya field yang dikirim yang diubah
async function update(id, body, newImage) {
  const old = await repo.findById(toId(id));
  if (!old) throw new NotFoundError('laptop tidak ditemukan');

  const has = (k) => body[k] !== undefined;
  const data = {};
  if (has('brand_id')) {
    data.brand_id = toId(body.brand_id, 'brand_id');
    await ensureBrand(data.brand_id);
  }
  if (has('name_laptop')) data.name_laptop = requireString(body.name_laptop, 'name_laptop', 150);
  if (has('price_laptop')) data.price_laptop = toInt(body.price_laptop, 'price_laptop');
  if (has('stok')) data.stok = toInt(body.stok, 'stok');
  if (has('spek')) data.spek = optionalString(body.spek, 'spek', 5000);
  if (newImage) data.image = newImage;

  const updated = await repo.update(old.id_laptop, data);
  if (newImage && old.image) deleteFile(config.uploadDir, old.image); // hapus foto lama
  return toDto(updated);
}

async function remove(id) {
  const old = await repo.findById(toId(id));
  if (!old) throw new NotFoundError('laptop tidak ditemukan');
  await repo.remove(old.id_laptop); // sudah ada di transaksi -> P2003 -> 409
  if (old.image) deleteFile(config.uploadDir, old.image);
}

module.exports = { list, detail, create, update, remove };
