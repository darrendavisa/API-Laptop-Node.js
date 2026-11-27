const repo = require('../repositories/cabangRepository');
const { NotFoundError } = require('../errors');
const { requireString, toId, parsePagination } = require('../utils/validate');

async function list(query) {
  const { page, limit, skip } = parsePagination(query);
  const { rows, total } = await repo.list({ skip, take: limit });
  return { rows, page, limit, total };
}

async function detail(id) {
  const c = await repo.findById(toId(id));
  if (!c) throw new NotFoundError('cabang tidak ditemukan');
  return c;
}

const create = (body) => repo.create({ alamat_toko: requireString(body.alamat_toko, 'alamat_toko') });

async function update(id, body) {
  await detail(id);
  return repo.update(toId(id), { alamat_toko: requireString(body.alamat_toko, 'alamat_toko') });
}

async function remove(id) {
  await detail(id);
  await repo.remove(toId(id));
}

module.exports = { list, detail, create, update, remove };
