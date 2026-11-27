const prisma = require('../db');

const list = async ({ skip, take }) => {
  const [rows, total] = await Promise.all([
    prisma.cabang.findMany({ skip, take, orderBy: { id_toko: 'asc' } }),
    prisma.cabang.count(),
  ]);
  return { rows, total };
};
const findById = (id_toko) => prisma.cabang.findUnique({ where: { id_toko } });
const create = (data) => prisma.cabang.create({ data });
const update = (id_toko, data) => prisma.cabang.update({ where: { id_toko }, data });
const remove = (id_toko) => prisma.cabang.delete({ where: { id_toko } });

module.exports = { list, findById, create, update, remove };
