const BaseModel = require('./BaseModel');
const { PERFIL_CLIENTE, ESTADO_ACTIVO } = require('../config/auth');
const { HttpError } = require('../middlewares/errorHandler');

const PERFILES = {
  1: 'Cliente',
  2: 'Administrador',
  3: 'Operativo'
};

const ESTADOS = {
  1: 'Creado',
  2: 'Activo',
  3: 'Suspendido',
  4: 'Inactivo'
};

class Usuario extends BaseModel {
  async findByEmail(email) {
    const rows = await this.query(
      `SELECT id_usuario, nombre, email, telefono, password, id_perfil, id_estado
       FROM usuarios
       WHERE email = ?
       LIMIT 1`,
      [email]
    );
    return rows[0] || null;
  }

  async findById(id) {
    const rows = await this.query(
      `SELECT id_usuario, nombre, email, telefono, id_perfil, id_estado
       FROM usuarios
       WHERE id_usuario = ?
       LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  }

  async create({ nombre, email, telefono, passwordHash }) {
    try {
      const result = await this.query(
        `INSERT INTO usuarios (
           nombre, email, telefono, password,
           id_tipo_identificacion, numero_identificacion, id_genero,
           id_perfil, id_estado
         ) VALUES (?, ?, ?, ?, NULL, NULL, NULL, ?, ?)`,
        [nombre, email, telefono, passwordHash, PERFIL_CLIENTE, ESTADO_ACTIVO]
      );
      return this.findById(result.insertId);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new HttpError(409, 'Ese correo ya está registrado.');
      }
      throw error;
    }
  }

  toPublic(row) {
    if (!row) return null;
    return {
      id: row.id_usuario,
      nombre: row.nombre,
      email: row.email,
      telefono: row.telefono,
      idPerfil: row.id_perfil,
      perfil: PERFILES[row.id_perfil] || null,
      idEstado: row.id_estado,
      estado: ESTADOS[row.id_estado] || null
    };
  }
}

module.exports = Usuario;
