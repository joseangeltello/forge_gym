const { HttpError } = require('./errorHandler');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HAS_LETTER = /\p{L}/u;
const HAS_NUMBER = /\d/;

function clean(value) {
  return String(value ?? '').trim();
}

function assertName(nombre) {
  const parts = nombre.split(/\s+/).filter(Boolean);
  const valid = parts.length >= 2 && /^[\p{L}][\p{L}\s'.-]{4,199}$/u.test(nombre);
  if (!valid) {
    throw new HttpError(400, 'Escribe tu nombre y al menos un apellido.');
  }
}

function assertEmail(email) {
  if (!EMAIL.test(email) || email.length > 200) {
    throw new HttpError(400, 'Escribe un correo electrónico válido.');
  }
}

function assertPhone(telefono) {
  const digits = telefono.replace(/[\s().-]/g, '').replace(/^\+?57/, '');
  if (!/^3\d{9}$/.test(digits)) {
    throw new HttpError(400, 'Escribe un celular colombiano de 10 dígitos.');
  }
  return digits;
}

function assertPassword(password) {
  if (password.length < 8 || password.length > 72 || !HAS_LETTER.test(password) || !HAS_NUMBER.test(password)) {
    throw new HttpError(400, 'La contraseña necesita mínimo 8 caracteres, con una letra y un número.');
  }
}

function validateRegister(req, res, next) {
  try {
    const nombre = clean(req.body.nombre);
    const email = clean(req.body.email).toLowerCase();
    const telefono = assertPhone(clean(req.body.telefono));
    const password = String(req.body.password ?? '');
    const passwordConfirm = String(req.body.passwordConfirm ?? '');

    assertName(nombre);
    assertEmail(email);
    assertPassword(password);

    if (password !== passwordConfirm) {
      throw new HttpError(400, 'Las contraseñas no coinciden.');
    }

    if (req.body.terms !== true) {
      throw new HttpError(400, 'Debes aceptar los términos y la política de datos.');
    }

    req.body = { nombre, email, telefono, password };
    next();
  } catch (error) {
    next(error);
  }
}

function validateLogin(req, res, next) {
  try {
    const email = clean(req.body.email).toLowerCase();
    const password = String(req.body.password ?? '');
    assertEmail(email);
    if (!password) {
      throw new HttpError(400, 'Escribe tu contraseña.');
    }
    req.body = { email, password };
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { validateRegister, validateLogin };
