const repo = require('../repositories/brandRepository');
const { NotFoundError } = require('../errors');
const { requireString, toId, parsePagination } = require('../utils/validate');

async function list(query) {
  const { page, limit, skip } = parsePagination(query);
  const { rows, total } = await repo.list({ skip, take: limit, q: typeof query.q === 'string' ? query.q : undefined });
  return { rows, page, limit, total };
}

async function detail(id) {
  const brand = await repo.findById(toId(id));
  if (!brand) throw new NotFoundError('brand tidak ditemukan');
  return brand;
}

const create = (body) => repo.create({ name_brand: requireString(body.name_brand, 'name_brand', 100) });

async function update(id, body) {
  await detail(id);
  return repo.update(toId(id), { name_brand: requireString(body.name_brand, 'name_brand', 100) });
}

async function remove(id) {
  await detail(id);
  await repo.remove(toId(id)); // masih punya laptop -> P2003 -> 409
}

module.exports = { list, detail, create, update, remove };
