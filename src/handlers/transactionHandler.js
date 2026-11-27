const svc = require('../services/transactionService');
const { ok, paginated } = require('../utils/response');

async function create(req, res, next) {
  try { ok(res, 201, await svc.create(req.userId, req.body || {})); } catch (err) { next(err); }
}

async function list(req, res, next) {
  try {
    const r = await svc.list(req.userId, req.role, req.query);
    paginated(res, 200, r.rows, r.page, r.limit, r.total);
  } catch (err) { next(err); }
}

async function detail(req, res, next) {
  try { ok(res, 200, await svc.detail(req.userId, req.role, req.params.id)); } catch (err) { next(err); }
}

module.exports = { create, list, detail };
