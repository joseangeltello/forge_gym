require('dotenv').config();
const mysql = require('mysql2/promise');

(async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });
  const [rows] = await connection.query(
    `SELECT id_usuario, nombre, email, telefono, id_perfil, id_estado,
            id_genero IS NULL AS genero_pendiente,
            numero_identificacion IS NULL AS identificacion_pendiente,
            CHAR_LENGTH(password) AS hash_len, LEFT(password, 4) AS hash_prefix
     FROM usuarios`
  );
  console.log(JSON.stringify(rows));
  await connection.query("DELETE FROM usuarios WHERE email = 'ana.formulario@forgegym.test'");
  const [count] = await connection.query('SELECT COUNT(*) AS n FROM usuarios');
  console.log('remaining', count[0].n);
  await connection.end();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
