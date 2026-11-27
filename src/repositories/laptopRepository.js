const prisma = require('../db');

const include = { brand: { select: { id_brand: true, name_brand: true } } };

async function list({ skip, take, where, orderBy }) {
  const [rows, total] = await Promise.all([
    prisma.laptop.findMany({ where, skip, take, orderBy, include }),
    prisma.laptop.count({ where }),
  ]);
  return { rows, total };
}
const findById = (id_laptop) => prisma.laptop.findUnique({ where: { id_laptop }, include });
const create = (data) => prisma.laptop.create({ data, include });
const update = (id_laptop, data) => prisma.laptop.update({ where: { id_laptop }, data, include });
const remove = (id_laptop) => prisma.laptop.delete({ where: { id_laptop } });

module.exports = { list, findById, create, update, remove };
