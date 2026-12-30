const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const passwords = require('../services/PasswordService');
const { HttpError } = require('../middlewares/errorHandler');
const { COOKIE_NAME, TOKEN_TTL, cookieOptions, ESTADO_ACTIVO } = require('../config/auth');

class AuthController {
  constructor(database) {
    this.usuarios = new Usuario(database);
  }

  register = async (req, res) => {
    const { nombre, email, telefono, password } = req.body;
    const passwordHash = await passwords.hash(password);
    const user = await this.usuarios.create({ nombre, email, telefono, passwordHash });
    res.status(201).json({ user: this.usuarios.toPublic(user) });
  };

  login = async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const user = await this.usuarios.findByEmail(email);
    const matches = user ? await passwords.verify(password, user.password) : false;

    if (!user || !matches) {
      throw new HttpError(401, 'Correo o contraseña incorrectos.');
    }

    if (user.id_estado !== ESTADO_ACTIVO) {
      throw new HttpError(403, 'Tu cuenta no está activa.');
    }

    this.#setSession(res, user);
    res.json({ user: this.usuarios.toPublic(user) });
  };

  me = async (req, res) => {
    res.json({ user: this.usuarios.toPublic(req.user) });
  };

  logout = async (req, res) => {
    res.clearCookie(COOKIE_NAME, cookieOptions());
    res.json({ ok: true });
  };

  #setSession(res, user) {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new HttpError(500, 'Falta JWT_SECRET en el servidor.');
    }

    const token = jwt.sign(
      { sub: user.id_usuario, perfil: user.id_perfil },
      secret,
      { expiresIn: TOKEN_TTL }
    );

    res.cookie(COOKIE_NAME, token, cookieOptions());
  }
}

module.exports = AuthController;
