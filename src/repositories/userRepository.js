const prisma = require('../db');

const userSelect = {
  id_user: true, name_user: true, role: true, password: true, no_telp: true, gmail: true,
};

const create = (u) =>
  prisma.user.create({
    data: { name_user: u.name_user, gmail: u.gmail, password: u.password, no_telp: u.no_telp, role: u.role || 'user' },
    select: userSelect,
  });

const findByGmail = (gmail) => prisma.user.findUnique({ where: { gmail }, select: userSelect });
const findById = (id_user) => prisma.user.findUnique({ where: { id_user }, select: userSelect });

const findAuthById = (id_user) => prisma.user.findUnique({ where: { id_user }, select: { id_user: true, role: true } });

async function updateProfile(id_user, data) {
  await prisma.user.update({ where: { id_user }, data });
}

async function updatePassword(id_user, password) {
  await prisma.user.update({ where: { id_user }, data: { password } });
}

module.exports = { create, findByGmail, findById, findAuthById, updateProfile, updatePassword };
