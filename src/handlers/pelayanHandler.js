const svc = require('../services/pelayanService');
const { ok, paginated } = require('../utils/response');

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res); } catch (err) { next(err); }
};

const list = wrap(async (req, res) => {
  const r = await svc.list(req.query);
  paginated(res, 200, r.rows, r.page, r.limit, r.total);
});
const detail = wrap(async (req, res) => ok(res, 200, await svc.detail(req.params.id)));
const create = wrap(async (req, res) => ok(res, 201, await svc.create(req.body || {})));
const update = wrap(async (req, res) => ok(res, 200, await svc.update(req.params.id, req.body || {})));
const remove = wrap(async (req, res) => {
  await svc.remove(req.params.id);
  ok(res, 200, { message: 'pelayan berhasil dihapus' });
});

module.exports = { list, detail, create, update, remove };
