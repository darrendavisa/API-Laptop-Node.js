const repo = require('../repositories/transactionRepository');
const { NotFoundError, ForbiddenError, InvalidInputError } = require('../errors');
const { toId, toInt, requireString, parsePagination } = require('../utils/validate');

const PAYMENT_METHODS = ['cash', 'transfer', 'debit', 'credit', 'qris', 'ewallet'];

function create(userId, body) {
  const payment_method = requireString(body.payment_method, 'payment_method', 50).toLowerCase();
  if (!PAYMENT_METHODS.includes(payment_method)) {
    throw new InvalidInputError(`payment_method harus salah satu dari: ${PAYMENT_METHODS.join(', ')}`);
  }
  return repo.createWithStock({
    user_id: userId,
    laptop_id: toId(body.laptop_id, 'laptop_id'),
    quantity: toInt(body.quantity, 'quantity', 1, 1000),
    payment_method,
    id_pelayan: toId(body.id_pelayan, 'id_pelayan'),
    toko_id: toId(body.toko_id, 'toko_id'),
  });
}

// admin melihat semua (bisa difilter), user biasa hanya melihat miliknya
async function list(userId, role, query) {
  const { page, limit, skip } = parsePagination(query);
  const where = {};
  if (role === 'admin') {
    if (query.user_id) where.user_id = toId(query.user_id, 'user_id');
    if (query.toko_id) where.toko_id = toId(query.toko_id, 'toko_id');
    if (query.laptop_id) where.laptop_id = toId(query.laptop_id, 'laptop_id');
  } else {
    where.user_id = userId;
  }
  const { rows, total } = await repo.list({ where, skip, take: limit });
  return { rows, page, limit, total };
}

async function detail(userId, role, id) {
  const trx = await repo.findById(toId(id));
  if (!trx) throw new NotFoundError('transaksi tidak ditemukan');
  if (role !== 'admin' && trx.user_id !== userId) throw new ForbiddenError();
  return trx;
}

module.exports = { create, list, detail };
