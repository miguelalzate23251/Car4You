/**
 * Script de diagnóstico para verificar conexión a Oracle
 * Ejecuta: npx tsx test-oracle.ts
 */

import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import { query, getPool, closePool } from "./lib/db";

async function testConnection() {
  console.log("🔍 Iniciando diagnóstico de Oracle...\n");

  // Paso 1: Verificar credenciales
  console.log("📋 Credenciales configuradas:");
  console.log(`   Usuario: ${process.env.DB_USER}`);
  console.log(`   Host: ${process.env.DB_CONNECTION_STRING}`);
  console.log(`   Node Env: ${process.env.NODE_ENV}\n`);

  try {
    // Paso 2: Intentar conexión
    console.log("🔗 Intentando conectar a Oracle...");
    const pool = await getPool();
    console.log("✅ Conexión exitosa al pool de Oracle\n");

    // Paso 3: Verificar tabla USUARIOS
    console.log("📊 Verificando tabla USUARIOS...");
    const result = await query(
      `SELECT COUNT(*) as TOTAL_USUARIOS FROM USUARIOS`
    );
    console.log(`✅ Tabla USUARIOS existe`);
    console.log(`   Total de usuarios: ${result.rows[0]?.TOTAL_USUARIOS || 0}\n`);

    // Paso 4: Buscar usuario de prueba
    console.log("🔍 Buscando usuario: juan@email.com");
    const userResult = await query(
      `SELECT ID_USUARIO, NOMBRE, CORREO, ID_ROL, ACTIVO FROM USUARIOS WHERE LOWER(CORREO) = LOWER(:1)`,
      ["juan@email.com"]
    );

    if (userResult.rowCount === 0) {
      console.log("❌ Usuario juan@email.com NO encontrado\n");
      console.log("📝 Listando todos los usuarios:");
      const allUsers = await query(
        `SELECT ID_USUARIO, NOMBRE, CORREO, ID_ROL FROM USUARIOS`
      );
      allUsers.rows.forEach((u: any, i: number) => {
        console.log(
          `   ${i + 1}. ${u.NOMBRE} (${u.CORREO}) - Rol ID: ${u.ID_ROL}`
        );
      });
    } else {
      console.log("✅ Usuario encontrado:");
      const user = userResult.rows[0];
      console.log(`   ID: ${user.ID_USUARIO}`);
      console.log(`   Nombre: ${user.NOMBRE}`);
      console.log(`   Correo: ${user.CORREO}`);
      console.log(`   Rol ID: ${user.ID_ROL}`);
      console.log(`   Activo: ${user.ACTIVO}\n`);
    }

    // Paso 5: Verificar tabla TIPOS_ROLES
    console.log("📊 Verificando tabla TIPOS_ROLES...");
    const rolesResult = await query(`SELECT * FROM TIPOS_ROLES`);
    console.log(`✅ Roles disponibles:`);
    rolesResult.rows.forEach((r: any) => {
      console.log(`   - ID ${r.ID_ROL}: ${r.NOMBRE}`);
    });

    console.log("\n✅ DIAGNÓSTICO COMPLETADO - Conexión OK\n");
  } catch (error) {
    console.error("\n❌ ERROR DE CONEXIÓN:");
    console.error(error);
    console.log("\n🔧 Posibles soluciones:");
    console.log("   1. Verifica que Oracle esté corriendo");
    console.log("   2. Verifica las credenciales en .env");
    console.log("   3. Verifica que localhost:1521/xe sea accesible");
  } finally {
    await closePool();
    process.exit(0);
  }
}

testConnection();
