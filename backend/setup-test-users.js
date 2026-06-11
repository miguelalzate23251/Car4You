#!/usr/bin/env node

/**
 * 🔐 CREAR USUARIOS DE PRUEBA
 *
 * Crea 3 usuarios de prueba para testing:
 * - Admin
 * - Conductor
 * - Pasajero
 *
 * Uso: node setup-test-users.js
 */

require('dotenv').config({ path: require('path').resolve(process.cwd(), '.env') });

const oracledb = require('oracledb');
const crypto = require('crypto');

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

// ============================================================================
// 🔒 FUNCIONES DE ENCRIPTACIÓN
// ============================================================================

function getEncryptionKey() {
  // USAR LA MISMA CLAVE QUE EL BACKEND
  const key = process.env.ENCRYPTION_KEY || "dev_encryption_key_change_in_production_12345678901234";
  return crypto.createHash("sha256").update(key).digest();
}

function encryptPassword(password) {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);

  let encrypted = cipher.update(password, "utf8", "hex");
  encrypted += cipher.final("hex");

  return iv.toString("hex") + ":" + encrypted;
}

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECTION_STRING,
};

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  white: '\x1b[37m',
  cyan: '\x1b[36m',
};

function log(color, ...args) {
  console.log(`${color}${args.join(' ')}${colors.reset}`);
}

async function setupTestUsers() {
  let connection;

  try {
    log(colors.blue, '\n📡 Conectando a Oracle Database...\n');
    connection = await oracledb.getConnection(dbConfig);
    log(colors.green, '✅ Conexión establecida\n');

    // Define test users
    const testUsers = [
      {
        nombre: 'Admin Test',
        correo: 'admin@test.com',
        password: 'admin123',
        id_rol: 3, // ADMIN
        role_name: 'ADMIN',
      },
      {
        nombre: 'Conductor Test',
        correo: 'conductor@test.com',
        password: 'conductor123',
        id_rol: 2, // CONDUCTOR
        role_name: 'CONDUCTOR',
      },
      {
        nombre: 'Pasajero Test',
        correo: 'pasajero@test.com',
        password: 'pasajero123',
        id_rol: 1, // PASAJERO
        role_name: 'PASAJERO',
      },
    ];

    log(colors.white, '═══════════════════════════════════════════════════════════');
    log(colors.yellow, '🔐 CREANDO USUARIOS DE PRUEBA');
    log(colors.white, '═══════════════════════════════════════════════════════════\n');

    for (const user of testUsers) {
      try {
        // Encriptar password
        const encryptedPassword = encryptPassword(user.password);

        // Check if user exists
        const checkResult = await connection.execute(
          `SELECT id_usuario FROM usuarios WHERE LOWER(correo) = LOWER(:1)`,
          [user.correo]
        );

        if (checkResult.rows.length > 0) {
          // Update existing user
          await connection.execute(
            `UPDATE usuarios SET nombre = :1, contrasena = :2, id_rol = :3
             WHERE LOWER(correo) = LOWER(:4)`,
            [user.nombre, encryptedPassword, user.id_rol, user.correo],
            { autoCommit: true }
          );
          log(colors.yellow, `⟳ Usuario ${user.role_name} actualizado`);
        } else {
          // Create new user
          await connection.execute(
            `INSERT INTO usuarios (nombre, correo, contrasena, id_rol, created_at)
             VALUES (:1, :2, :3, :4, SYSDATE)`,
            [user.nombre, user.correo, encryptedPassword, user.id_rol],
            { autoCommit: true }
          );
          log(colors.green, `✅ Usuario ${user.role_name} creado`);
        }
      } catch (err) {
        log(colors.red, `❌ Error con ${user.role_name}: ${err.message}`);
      }
    }

    // Display credentials
    log(colors.white, '\n═══════════════════════════════════════════════════════════');
    log(colors.cyan, '📋 CREDENCIALES DE PRUEBA');
    log(colors.white, '═══════════════════════════════════════════════════════════\n');

    log(colors.green, '🔓 ADMIN');
    log(colors.white, '  Correo:     admin@test.com');
    log(colors.white, '  Contraseña: admin123\n');

    log(colors.blue, '🚗 CONDUCTOR');
    log(colors.white, '  Correo:     conductor@test.com');
    log(colors.white, '  Contraseña: conductor123\n');

    log(colors.cyan, '👤 PASAJERO');
    log(colors.white, '  Correo:     pasajero@test.com');
    log(colors.white, '  Contraseña: pasajero123\n');

    log(colors.white, '═══════════════════════════════════════════════════════════');
    log(colors.green, '✅ LISTO - Usa estas credenciales para testing');
    log(colors.white, '═══════════════════════════════════════════════════════════\n');

  } catch (err) {
    log(colors.red, '\n❌ ERROR:', err.message);
    process.exit(1);
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        log(colors.red, 'Error cerrando conexión:', err);
      }
    }
  }
}

setupTestUsers();
