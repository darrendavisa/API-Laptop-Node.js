const repo = require('../repositories/pelayanRepository');
const { NotFoundError } = require('../errors');
const { requireString, optionalString, toId, parsePagination } = require('../utils/validate');

function build(b) {
  return {
    nama_pelayan: requireString(b.nama_pelayan, 'nama_pelayan', 100),
    alamat_pelayan: optionalString(b.alamat_pelayan, 'alamat_pelayan', 255),
    no_telp_pelayan: optionalString(b.no_telp_pelayan, 'no_telp_pelayan', 20),
  };
}

async function list(query) {
  const { page, limit, skip } = parsePagination(query);
  const { rows, total } = await repo.list({ skip, take: limit, q: typeof query.q === 'string' ? query.q : undefined });
  return { rows, page, limit, total };
}

async function detail(id) {
  const p = await repo.findById(toId(id));
  if (!p) throw new NotFoundError('pelayan tidak ditemukan');
  return p;
}

const create = (body) => repo.create(build(body));

async function update(id, body) {
  await detail(id);
  return repo.update(toId(id), build(body));
}

async function remove(id) {
  await detail(id);
  await repo.remove(toId(id));
}

module.exports = { list, detail, create, update, remove };
