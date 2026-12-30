const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { HttpError } = require('./errorHandler');
const { COOKIE_NAME, ESTADO_ACTIVO } = require('../config/auth');

function authenticate(database) {
  const usuarios = new Usuario(database);

  return async (req, res, next) => {
    try {
      const token = req.cookies?.[COOKIE_NAME];
      if (!token) {
        throw new HttpError(401, 'Necesitas iniciar sesión.');
      }

      let payload;
      try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
      } catch {
        throw new HttpError(401, 'La sesión expiró. Vuelve a iniciar sesión.');
      }

      const user = await usuarios.findById(payload.sub);
      if (!user || user.id_estado !== ESTADO_ACTIVO) {
        throw new HttpError(401, 'Tu cuenta no está activa.');
      }

      req.user = user;
      next();
    } catch (error) {
      next(error);
    }
  };
}

module.exports = authenticate;
