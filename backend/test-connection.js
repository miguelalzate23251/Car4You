/**
 * Script de diagnóstico de conexión Oracle.
 *
 * Uso:
 *   cd C:\Users\ma220\PPI_nextJs\car4you\backend
 *   node test-connection.js
 *
 * Te dice EXACTAMENTE qué credenciales usa, prueba la conexión,
 * y si funciona te lista los usuarios de la tabla.
 */

require("dotenv").config({ path: require("path").resolve(__dirname, ".env") });
const oracledb = require("oracledb");

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

function maskPassword(p) {
  if (!p) return "(VACÍO)";
  if (p.length <= 2) return "*".repeat(p.length);
  return p[0] + "*".repeat(p.length - 2) + p[p.length - 1];
}

async function main() {
  console.log("\n=== DIAGNÓSTICO DE CONEXIÓN ORACLE ===\n");

  console.log("📋 Variables leídas del .env:");
  console.log("   DB_USER             =", JSON.stringify(process.env.DB_USER));
  console.log(
    "   DB_PASSWORD         =",
    maskPassword(process.env.DB_PASSWORD),
    `(longitud: ${process.env.DB_PASSWORD?.length || 0})`
  );
  console.log("   DB_CONNECTION_STRING=", JSON.stringify(process.env.DB_CONNECTION_STRING));
  console.log("");

  if (!process.env.DB_USER || !process.env.DB_PASSWORD || !process.env.DB_CONNECTION_STRING) {
    console.error("❌ Faltan variables de entorno. Revisa el archivo .env.");
    process.exit(1);
  }

  // Detectar caracteres sospechosos en la password
  const pwd = process.env.DB_PASSWORD;
  if (pwd.startsWith(" ") || pwd.endsWith(" ")) {
    console.warn("⚠️  La password tiene ESPACIOS al inicio/final. Quita los espacios o envuélvela en comillas.");
  }
  if (pwd.startsWith('"') && pwd.endsWith('"')) {
    console.warn(
      "⚠️  Tu password EMPIEZA y TERMINA con comillas dobles. dotenv las descarta — pero si tu password real las incluye, hay problema."
    );
  }

  console.log("🔌 Intentando conectar a Oracle...\n");

  let conn;
  try {
    conn = await oracledb.getConnection({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECTION_STRING,
    });
    console.log("✅ CONEXIÓN EXITOSA\n");
  } catch (e) {
    console.error("❌ FALLO LA CONEXIÓN");
    console.error("   Código:", e.errorNum || e.code);
    console.error("   Mensaje:", e.message);
    console.error("");
    console.error("🩺 Diagnóstico:");
    if (e.errorNum === 1017) {
      console.error("   ORA-01017 = usuario/contraseña no válidos.");
      console.error("   Causas frecuentes:");
      console.error("    1) La password en .env no coincide con la real.");
      console.error("    2) La password tiene caracteres especiales (#, $, !, @) y NO está entre comillas.");
      console.error("    3) La password tiene espacios al inicio/final.");
      console.error("    4) En Oracle 12c+ las passwords son CASE-SENSITIVE; ¿coincide la mayúscula/minúscula?");
      console.error("    5) Tu cuenta Oracle está EXPIRED. En SQL Developer ejecuta:");
      console.error("       SELECT username, account_status, expiry_date FROM dba_users WHERE username = 'C##PPI';");
    } else if (e.errorNum === 12541) {
      console.error("   ORA-12541 = no escucha el listener en localhost:1521. ¿Oracle XE está corriendo?");
    } else if (e.errorNum === 12514) {
      console.error("   ORA-12514 = el listener no conoce el service 'xe'. Prueba 'XEPDB1' o 'orcl'.");
    }
    process.exit(2);
  }

  // Conectó: ahora intentamos query simple
  try {
    console.log("📦 SELECT 1 FROM dual:");
    const r1 = await conn.execute("SELECT 1 AS uno FROM dual");
    console.log("   →", r1.rows, "\n");
  } catch (e) {
    console.error("❌ Falló SELECT 1 FROM dual:", e.message);
  }

  // Listar tablas del esquema
  try {
    console.log("📦 Tablas del esquema actual:");
    const r2 = await conn.execute(
      "SELECT table_name FROM user_tables ORDER BY table_name"
    );
    if (r2.rows.length === 0) {
      console.log("   (ninguna tabla — ¿el esquema está vacío?)");
    } else {
      r2.rows.forEach((row) => console.log("   •", row.TABLE_NAME));
    }
    console.log("");
  } catch (e) {
    console.error("⚠️  Error listando tablas:", e.message);
  }

  // Probar usuarios
  try {
    console.log("📦 Primeros 5 usuarios de la tabla USUARIOS:");
    const r3 = await conn.execute(
      "SELECT id_usuario, nombre, correo FROM usuarios WHERE ROWNUM <= 5"
    );
    if (r3.rows.length === 0) {
      console.log("   (sin filas en USUARIOS — necesitas insertar usuarios de prueba)");
    } else {
      r3.rows.forEach((row) => console.log("   •", row));
    }
    console.log("");
  } catch (e) {
    console.error("⚠️  La tabla USUARIOS no existe o no es accesible:", e.message);
  }

  await conn.close();
  console.log("=== FIN DIAGNÓSTICO ===\n");
}

main().catch((e) => {
  console.error("Error inesperado:", e);
  process.exit(99);
});
