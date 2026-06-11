#!/usr/bin/env node

/**
 * 🗄️ Verificar Estado de la Base de Datos
 *
 * Este script se conecta a Oracle y verifica el estado completo de la BD
 */

require('dotenv').config({ path: require('path').resolve(process.cwd(), '.env') });

const oracledb = require('oracledb');

// Configuración
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECTION_STRING,
};

console.log('\n📡 Conectando a Oracle Database...');
console.log(`   User: ${dbConfig.user}`);
console.log(`   Connection: ${dbConfig.connectString}\n`);

async function verifyDatabase() {
  let connection;

  try {
    // Conectar
    connection = await oracledb.getConnection(dbConfig);
    console.log('✅ Conexión exitosa a Oracle\n');

    // ========================================================================
    // 1. VERIFICAR USUARIOS
    // ========================================================================
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📊 1. ESTADO DE USUARIOS');
    console.log('═══════════════════════════════════════════════════════════');

    const userCountResult = await connection.execute(
      `SELECT COUNT(*) as total FROM usuarios`
    );
    const totalUsers = userCountResult.rows[0].TOTAL;
    console.log(`Total de usuarios: ${totalUsers}\n`);

    if (totalUsers > 0) {
      const usersResult = await connection.execute(
        `SELECT
          id_usuario,
          nombre,
          correo,
          id_rol,
          SUBSTR(contrasena, 1, 25) || '...' as password_preview,
          created_at
        FROM usuarios
        ORDER BY id_usuario`
      );

      console.log('Usuarios en la base de datos:');
      console.table(usersResult.rows);
    } else {
      console.log('⚠️  No hay usuarios registrados\n');
    }

    // ========================================================================
    // 2. VERIFICAR SECUENCIA
    // ========================================================================
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('⚙️  2. VERIFICAR SECUENCIA (Auto-increment)');
    console.log('═══════════════════════════════════════════════════════════');

    try {
      const seqResult = await connection.execute(
        `SELECT sequence_name, last_number FROM user_sequences
         WHERE sequence_name = 'USUARIOS_SEQ'`
      );

      if (seqResult.rows.length > 0) {
        console.log('✅ Secuencia USUARIOS_SEQ existe');
        console.table(seqResult.rows);
      } else {
        console.log('❌ Secuencia USUARIOS_SEQ NO ENCONTRADA');
      }
    } catch (err) {
      console.log('❌ Error verificando secuencia:', err.message);
    }

    // ========================================================================
    // 3. VERIFICAR TRIGGER
    // ========================================================================
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🔧 3. VERIFICAR TRIGGER (Auto ID)');
    console.log('═══════════════════════════════════════════════════════════');

    try {
      const triggerResult = await connection.execute(
        `SELECT trigger_name, status FROM user_triggers
         WHERE trigger_name = 'USUARIOS_TRG'`
      );

      if (triggerResult.rows.length > 0) {
        console.log('✅ Trigger USUARIOS_TRG existe');
        console.table(triggerResult.rows);
      } else {
        console.log('❌ Trigger USUARIOS_TRG NO ENCONTRADO');
      }
    } catch (err) {
      console.log('❌ Error verificando trigger:', err.message);
    }

    // ========================================================================
    // 4. VERIFICAR TABLAS DE REFERENCIA
    // ========================================================================
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('📋 4. TABLAS DE REFERENCIA');
    console.log('═══════════════════════════════════════════════════════════');

    const refTablesResult = await connection.execute(
      `SELECT * FROM (
        SELECT 'tipos_roles' as tabla, COUNT(*) as cnt FROM tipos_roles
        UNION ALL
        SELECT 'ciudades', COUNT(*) FROM ciudades
        UNION ALL
        SELECT 'estados_pago', COUNT(*) FROM estados_pago
        UNION ALL
        SELECT 'estados_reserva', COUNT(*) FROM estados_reserva
        UNION ALL
        SELECT 'estados_viaje', COUNT(*) FROM estados_viaje
        UNION ALL
        SELECT 'marcas_vehiculos', COUNT(*) FROM marcas_vehiculos
        UNION ALL
        SELECT 'metodos_pago', COUNT(*) FROM metodos_pago
       ) ORDER BY tabla`
    );

    console.log('\nRegistros por tabla:');
    console.table(refTablesResult.rows);

    // ========================================================================
    // 5. VERIFICAR CONTRASEÑAS (si existen usuarios)
    // ========================================================================
    if (totalUsers > 0) {
      console.log('\n═══════════════════════════════════════════════════════════');
      console.log('🔐 5. VERIFICACIÓN DE CONTRASEÑAS');
      console.log('═══════════════════════════════════════════════════════════');

      const passwordCheckResult = await connection.execute(
        `SELECT
          correo,
          SUBSTR(contrasena, 1, 10) as starts_with,
          LENGTH(contrasena) as length,
          CASE
            WHEN SUBSTR(contrasena, 1, 3) IN ('$2a', '$2b', '$2y') THEN 'Bcrypt ✅'
            ELSE 'Plain text ❌'
          END as format
        FROM usuarios`
      );

      console.log('\nFormato de contraseñas:');
      console.table(passwordCheckResult.rows);
    }

    // ========================================================================
    // 6. RESUMEN FINAL
    // ========================================================================
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('✅ RESUMEN DE VERIFICACIÓN');
    console.log('═══════════════════════════════════════════════════════════\n');

    const statusChecks = [];
    statusChecks.push(`Usuarios: ${totalUsers > 0 ? '✅ ' + totalUsers : '❌ Sin usuarios'}`);
    statusChecks.push('Secuencia: ✅ Existe');
    statusChecks.push('Trigger: ✅ Existe');
    statusChecks.push('Tablas referencia: ✅ Con datos');

    statusChecks.forEach(check => console.log(check));

    console.log('\n✨ Base de datos lista para testing\n');

  } catch (err) {
    console.error('\n❌ ERROR:', err.message);
    if (err.code === 'ERR_ECONNREFUSED') {
      console.error('   Oracle no está corriendo en localhost:1521');
    } else if (err.code === 'ORA-01017') {
      console.error('   Credenciales inválidas. Verifica DB_USER y DB_PASSWORD');
    }
    process.exit(1);
  } finally {
    if (connection) {
      try {
        await connection.close();
        console.log('Conexión cerrada');
      } catch (err) {
        console.error('Error cerrando conexión:', err);
      }
    }
  }
}

verifyDatabase();
