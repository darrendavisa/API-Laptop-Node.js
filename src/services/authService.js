const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const { InvalidInputError, ConflictError, NotFoundError } = require('../errors');
const { requireString, optionalString } = require('../utils/validate');

// bcrypt hanya membaca 72 byte pertama; batasi supaya tidak menipu & tidak jadi beban CPU
const MAX_PASSWORD_BYTES = 72;
// hash tiruan: dipakai saat gmail tidak ada, supaya waktu respons login SAMA
const DUMMY_HASH = bcrypt.hashSync('dummy-password-untuk-timing', 10);

const GMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toSafeUser(u) {
  return { id_user: u.id_user, name_user: u.name_user, role: u.role, no_telp: u.no_telp, gmail: u.gmail };
}

function validGmail(v) {
  const g = requireString(v, 'gmail', 150).toLowerCase();
  if (!GMAIL_RE.test(g)) throw new InvalidInputError('format gmail tidak valid');
  return g;
}

// Register publik SELALU membuat role 'user'. Admin dibuat lewat
// `npm run create-admin` supaya orang tidak bisa daftar sebagai admin.
async function register({ name_user, gmail, password, no_telp }) {
  const name = requireString(name_user, 'name_user', 100);
  const mail = validGmail(gmail);
  if (typeof password !== 'string' || password.length < 6 || Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    throw new InvalidInputError('password minimal 6 karakter dan maksimal 72 byte');
  }
  const telp = optionalString(no_telp, 'no_telp', 20);

  if (await userRepository.findByGmail(mail)) throw new ConflictError('gmail sudah terdaftar');

  const hashed = await bcrypt.hash(password, 10);
  const user = await userRepository.create({ name_user: name, gmail: mail, password: hashed, no_telp: telp, role: 'user' });
  return toSafeUser(user);
}

async function login(gmail, password) {
  if (typeof gmail !== 'string' || typeof password !== 'string') {
    throw new InvalidInputError('gmail atau password salah');
  }
  const user = await userRepository.findByGmail(gmail.trim().toLowerCase());
  if (!user) {
    await bcrypt.compare(password, DUMMY_HASH); // samakan waktu respons
    throw new NotFoundError('gmail atau password salah');
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new InvalidInputError('gmail atau password salah');

  return { token: generateToken(user), user: toSafeUser(user) };
}

async function profile(userId) {
  const user = await userRepository.findById(userId);
  if (!user) throw new NotFoundError();
  return toSafeUser(user);
}

async function updateProfile(userId, { name_user, gmail, no_telp }) {
  const data = {
    name_user: requireString(name_user, 'name_user', 100),
    gmail: validGmail(gmail),
    no_telp: optionalString(no_telp, 'no_telp', 20),
  };
  await userRepository.updateProfile(userId, data); // gmail duplikat -> P2002 -> 409
}

async function updatePassword(userId, passwordLama, passwordBaru) {
  const user = await userRepository.findById(userId);
  if (!user) throw new NotFoundError();

  const match = typeof passwordLama === 'string' && (await bcrypt.compare(passwordLama, user.password));
  if (!match || typeof passwordBaru !== 'string' || passwordBaru.length < 6 || Buffer.byteLength(passwordBaru) > MAX_PASSWORD_BYTES) {
    throw new InvalidInputError('password lama salah atau password baru terlalu pendek');
  }

  await userRepository.updatePassword(userId, await bcrypt.hash(passwordBaru, 10));
}

function generateToken(user) {
  return jwt.sign({ sub: user.id_user, role: user.role }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: '24h',
  });
}

module.exports = { register, login, profile, updateProfile, updatePassword };
