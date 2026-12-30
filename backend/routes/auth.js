const { Router } = require('express');
const AuthController = require('../controllers/AuthController');
const authenticate = require('../middlewares/authenticate');
const { validateRegister, validateLogin } = require('../middlewares/validateAuth');

function createAuthRouter(database) {
  const router = Router();
  const auth = new AuthController(database);
  const requireSession = authenticate(database);

  router.post('/register', validateRegister, auth.register);
  router.post('/login', validateLogin, auth.login);
  router.get('/me', requireSession, auth.me);
  router.post('/logout', auth.logout);

  return router;
}

module.exports = createAuthRouter;
