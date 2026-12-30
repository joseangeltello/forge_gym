const mysql = require('mysql2/promise');

class Database {
  constructor() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'forge_gym',
      waitForConnections: true,
      connectionLimit: 10,
      namedPlaceholders: true
    });
    this.connected = false;
  }

  async connect() {
    try {
      const connection = await this.pool.getConnection();
      await connection.ping();
      connection.release();
      this.connected = true;
    } catch (error) {
      this.connected = false;
      console.warn(`MySQL no disponible: ${error.message}`);
    }
  }

  async query(sql, params = []) {
    const [rows] = await this.pool.query(sql, params);
    return rows;
  }
}

module.exports = Database;
