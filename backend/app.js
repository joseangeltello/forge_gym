const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const Database = require('./config/database');
const createRouter = require('./routes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

class App {
  constructor() {
    this.express = express();
    this.database = new Database();
    this.port = Number(process.env.PORT) || 4000;
    this.#configure();
    this.#routes();
  }

  #configure() {
    const origin = process.env.CORS_ORIGIN || 'http://localhost:3000';
    this.express.use(cors({ origin, credentials: true }));
    this.express.use(cookieParser());
    this.express.use(express.json());
  }

  #routes() {
    this.express.use('/api', createRouter(this.database));
    this.express.use(notFound);
    this.express.use(errorHandler);
  }

  async start() {
    await this.database.connect();
    await new Promise((resolve) => {
      this.server = this.express.listen(this.port, () => {
        const database = this.database.connected ? 'MySQL conectado' : 'MySQL pendiente';
        console.log(`Forge Gym API en http://localhost:${this.port} (${database})`);
        resolve();
      });
    });
  }
}

module.exports = App;
