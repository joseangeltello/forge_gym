class BaseModel {
  constructor(database) {
    if (!database) {
      throw new Error('BaseModel requiere una instancia de Database');
    }
    this.database = database;
  }

  query(sql, params) {
    return this.database.query(sql, params);
  }
}

module.exports = BaseModel;
