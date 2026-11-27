const { InvalidInputError } = require('../errors');

function toId(v, label = 'id') {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) throw new InvalidInputError(`${label} tidak valid`);
  return n;
}

function toInt(v, label, min = 0, max = 2000000000) {
  if (v === undefined || v === null || v === '') throw new InvalidInputError(`${label} wajib diisi`);
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new InvalidInputError(`${label} harus bilangan bulat antara ${min} dan ${max}`);
  }
  return n;
}

function requireString(v, label, max = 255) {
  if (typeof v !== 'string' || !v.trim()) throw new InvalidInputError(`${label} wajib diisi`);
  const s = v.trim();
  if (s.length > max) throw new InvalidInputError(`${label} maksimal ${max} karakter`);
  return s;
}

function optionalString(v, label, max = 255) {
  if (v === undefined || v === null || v === '') return null;
  return requireString(String(v), label, max);
}

function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  return { page, limit, skip: (page - 1) * limit };
}

module.exports = { toId, toInt, requireString, optionalString, parsePagination };
