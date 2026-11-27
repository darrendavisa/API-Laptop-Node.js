const prisma = require('../db');

const list = async ({ skip, take, q }) => {
  const where = q ? { name_brand: { contains: q, mode: 'insensitive' } } : {};
  const [rows, total] = await Promise.all([
    prisma.brandLaptop.findMany({ where, skip, take, orderBy: { id_brand: 'asc' } }),
    prisma.brandLaptop.count({ where }),
  ]);
  return { rows, total };
};
const findById = (id_brand) => prisma.brandLaptop.findUnique({ where: { id_brand } });
const create = (data) => prisma.brandLaptop.create({ data });
const update = (id_brand, data) => prisma.brandLaptop.update({ where: { id_brand }, data });
const remove = (id_brand) => prisma.brandLaptop.delete({ where: { id_brand } });

module.exports = { list, findById, create, update, remove };
