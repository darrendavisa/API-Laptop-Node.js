const prisma = require('../db');

const list = async ({ skip, take, q }) => {
  const where = q ? { nama_pelayan: { contains: q, mode: 'insensitive' } } : {};
  const [rows, total] = await Promise.all([
    prisma.pelayan.findMany({ where, skip, take, orderBy: { id_pelayan: 'asc' } }),
    prisma.pelayan.count({ where }),
  ]);
  return { rows, total };
};
const findById = (id_pelayan) => prisma.pelayan.findUnique({ where: { id_pelayan } });
const create = (data) => prisma.pelayan.create({ data });
const update = (id_pelayan, data) => prisma.pelayan.update({ where: { id_pelayan }, data });
const remove = (id_pelayan) => prisma.pelayan.delete({ where: { id_pelayan } });

module.exports = { list, findById, create, update, remove };
