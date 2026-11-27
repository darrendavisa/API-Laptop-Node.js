const authService = require('../services/authService');
const { AppError } = require('../errors');
const { ok } = require('../utils/response');

async function register(req, res, next) {
  try {
    ok(res, 201, await authService.register(req.body || {}));
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { gmail, password } = req.body || {};
    ok(res, 200, await authService.login(gmail, password));
  } catch (err) {
    // "gmail tidak ditemukan" & "password salah" sengaja dibalas SAMA (401).
    // Error non-AppError (mis. database mati) tetap diteruskan apa adanya.
    if (err instanceof AppError) {
      err.status = 401;
      err.code = 'UNAUTHORIZED';
      err.message = 'gmail atau password salah';
    }
    next(err);
  }
}

async function profile(req, res, next) {
  try {
    ok(res, 200, await authService.profile(req.userId));
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    await authService.updateProfile(req.userId, req.body || {});
    ok(res, 200, { message: 'profil berhasil diperbarui' });
  } catch (err) {
    next(err);
  }
}

async function updatePassword(req, res, next) {
  try {
    const { password_lama, password_baru } = req.body || {};
    await authService.updatePassword(req.userId, password_lama, password_baru);
    ok(res, 200, { message: 'password berhasil diperbarui' });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, profile, updateProfile, updatePassword };
