require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const pool = require('./config/db');

async function crearUsuarioAdmin() {
  const nombreUsuario = process.env.SEED_ADMIN_NOMBRE || 'admin';
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;

  try {
    if (!email || !password) {
      throw new Error('Configura SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD en Backend/.env');
    }

    const emailNormalizado = email.trim().toLowerCase();
    const [existentes] = await pool.query(
      'SELECT id_usuario FROM usuarios WHERE email = ? OR nombre_usuario = ? LIMIT 1',
      [emailNormalizado, nombreUsuario]
    );

    if (existentes.length > 0) {
      console.log(`El usuario ${emailNormalizado} ya existe. No se crea de nuevo.`);
      return;
    }

    const passwordEncriptada = await bcrypt.hash(password, 10);
    const salt = crypto.randomBytes(16).toString('hex');

    await pool.query(
      'INSERT INTO usuarios (nombre_usuario, email, password, salt, rol) VALUES (?, ?, ?, ?, ?)',
      [nombreUsuario, emailNormalizado, passwordEncriptada, salt, 'admin']
    );

    console.log(`Usuario administrador creado con exito: ${emailNormalizado}`);
  } catch (error) {
    console.error('Error creando el usuario administrador:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

crearUsuarioAdmin().catch((error) => {
  console.error('Error cerrando la conexion de la base de datos:', error);
  process.exitCode = 1;
});
