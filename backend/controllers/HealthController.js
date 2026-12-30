class HealthController {
  constructor(database) {
    this.database = database;
  }

  status(req, res) {
    res.json({
      service: 'forge-gym-api',
      status: 'ok',
      database: this.database.connected ? 'connected' : 'disconnected'
    });
  }
}

module.exports = HealthController;
