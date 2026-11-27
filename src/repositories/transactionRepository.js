const prisma = require('../db');
const { InvalidInputError, NotFoundError } = require('../errors');

const include = {
  user: { select: { id_user: true, name_user: true } },
  laptop: { select: { id_laptop: true, name_laptop: true, price_laptop: true } },
  pelayan: { select: { id_pelayan: true, nama_pelayan: true } },
  cabang: { select: { id_toko: true, alamat_toko: true } },
};

// Cek stok + kurangi stok + catat log dilakukan dalam SATU transaksi database.
// updateMany dengan syarat stok >= quantity membuat pengurangan stok atomik,
// jadi dua pembeli bersamaan tidak bisa membuat stok jadi minus.
function createWithStock({ user_id, laptop_id, quantity, payment_method, id_pelayan, toko_id }) {
  return prisma.$transaction(async (tx) => {
    const laptop = await tx.laptop.findUnique({ where: { id_laptop: laptop_id } });
    if (!laptop) throw new NotFoundError('laptop tidak ditemukan');
    if (!(await tx.pelayan.findUnique({ where: { id_pelayan } }))) throw new NotFoundError('pelayan tidak ditemukan');
    if (!(await tx.cabang.findUnique({ where: { id_toko: toko_id } }))) throw new NotFoundError('cabang tidak ditemukan');

    const total_price = laptop.price_laptop * quantity;
    if (total_price > 2147483647) throw new InvalidInputError('total harga terlalu besar');

    const dec = await tx.laptop.updateMany({
      where: { id_laptop: laptop_id, stok: { gte: quantity } },
      data: { stok: { decrement: quantity } },
    });
    if (dec.count === 0) throw new InvalidInputError(`stok tidak mencukupi (sisa ${laptop.stok})`);

    return tx.logTransaction.create({
      data: {
        user_id, laptop_id, quantity, payment_method, id_pelayan, toko_id,
        total_price, // harga dihitung server, bukan dari client
      },
      include,
    });
  });
}

async function list({ where, skip, take }) {
  const [rows, total] = await Promise.all([
    prisma.logTransaction.findMany({ where, skip, take, include, orderBy: { id_log_transaction: 'desc' } }),
    prisma.logTransaction.count({ where }),
  ]);
  return { rows, total };
}

const findById = (id_log_transaction) => prisma.logTransaction.findUnique({ where: { id_log_transaction }, include });

module.exports = { createWithStock, list, findById };
