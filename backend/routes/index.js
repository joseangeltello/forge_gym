const { Router } = require('express');
const HealthController = require('../controllers/HealthController');
const createAuthRouter = require('./auth');

function createRouter(database) {
  const router = Router();
  const health = new HealthController(database);

  router.get('/health', (req, res) => health.status(req, res));
  router.use('/auth', createAuthRouter(database));

  return router;
}

module.exports = createRouter;
