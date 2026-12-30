const PERFIL_CLIENTE = 1;
const ESTADO_ACTIVO = 2;

const COOKIE_NAME = 'forge_session';
const TOKEN_TTL = process.env.JWT_EXPIRES_IN || '8h';

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/'
  };
}

module.exports = {
  PERFIL_CLIENTE,
  ESTADO_ACTIVO,
  COOKIE_NAME,
  TOKEN_TTL,
  cookieOptions
};
