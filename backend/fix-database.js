#!/usr/bin/env node

/**
 * 🔧 FIX CAR4YOU DATABASE
 *
 * Soluciona automáticamente:
 * 1. Duplicados en tabla usuarios
 * 2. Crea secuencias y triggers para todas las tablas
 *
 * Uso: node fix-database.js
 */

require('dotenv').config({ path: require('path').resolve(process.cwd(), '.env') });

const oracledb = require('oracledb');

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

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
};

function log(color, ...args) {
  console.log(`${color}${args.join(' ')}${colors.reset}`);
}

async function fixDatabase() {
  let connection;

  try {
    log(colors.blue, '\n📡 Conectando a Oracle Database...\n');
    connection = await oracledb.getConnection(dbConfig);
    log(colors.green, '✅ Conexión establecida\n');

    // ====================================================================
    // 1. LIMPIAR DUPLICADOS EN USUARIOS
    // ====================================================================
    log(colors.white, '═══════════════════════════════════════════════════════════');
    log(colors.yellow, '🧹 1. LIMPIANDO DUPLICADOS DE USUARIOS');
    log(colors.white, '═══════════════════════════════════════════════════════════\n');

    // Ver duplicados antes
    const dupCheckBefore = await connection.execute(
      `SELECT correo, COUNT(*) as cantidad FROM usuarios GROUP BY correo HAVING COUNT(*) > 1`
    );

    if (dupCheckBefore.rows.length > 0) {
      log(colors.yellow, '⚠️  Correos duplicados encontrados:');
      dupCheckBefore.rows.forEach(row => {
        log(colors.yellow, `   - ${row.CORREO}: ${row.CANTIDAD} registros`);
      });

      // Eliminar duplicados (mantener solo el más reciente)
      await connection.execute(
        `DELETE FROM usuarios
         WHERE id_usuario NOT IN (
           SELECT MAX(id_usuario) FROM usuarios GROUP BY LOWER(correo)
         )`,
        {},
        { autoCommit: true }
      );

      log(colors.green, '\n✅ Duplicados eliminados\n');
    } else {
      log(colors.green, '✅ No hay duplicados\n');
    }

    // ====================================================================
    // 2. CREAR SECUENCIAS Y TRIGGERS PARA TODAS LAS TABLAS
    // ====================================================================
    log(colors.white, '═══════════════════════════════════════════════════════════');
    log(colors.yellow, '⚙️  2. CREANDO SECUENCIAS Y TRIGGERS');
    log(colors.white, '═══════════════════════════════════════════════════════════\n');

    const tables = [
      { name: 'ciudades', idColumn: 'id_ciudad', seqName: 'ciudades_seq' },
      { name: 'estados_pago', idColumn: 'id_estado_pago', seqName: 'estados_pago_seq' },
      { name: 'estados_reserva', idColumn: 'id_estado_reserva', seqName: 'estados_reserva_seq' },
      { name: 'estados_viaje', idColumn: 'id_estado_viaje', seqName: 'estados_viaje_seq' },
      { name: 'marcas_vehiculos', idColumn: 'id_marca', seqName: 'marcas_vehiculos_seq' },
      { name: 'metodos_pago', idColumn: 'id_metodo_pago', seqName: 'metodos_pago_seq' },
      { name: 'tipos_roles', idColumn: 'id_rol', seqName: 'tipos_roles_seq' },
    ];

    for (const table of tables) {
      try {
        // Verificar si secuencia existe
        const seqCheck = await connection.execute(
          `SELECT sequence_name FROM user_sequences WHERE sequence_name = '${table.seqName.toUpperCase()}'`
        );

        if (seqCheck.rows.length === 0) {
          // Crear secuencia
          await connection.execute(
            `CREATE SEQUENCE ${table.seqName}
             START WITH 1
             INCREMENT BY 1
             NOCACHE`,
            {},
            { autoCommit: true }
          );
          log(colors.green, `✅ Secuencia ${table.seqName} creada`);
        } else {
          log(colors.green, `✅ Secuencia ${table.seqName} ya existe`);
        }

        // Verificar si trigger existe
        const triggerName = `${table.name.substring(0, 15)}_trg`;
        const triggerCheck = await connection.execute(
          `SELECT trigger_name FROM user_triggers WHERE trigger_name = '${triggerName.toUpperCase()}'`
        );

        if (triggerCheck.rows.length === 0) {
          // Crear trigger
          const triggerSql = `
            CREATE OR REPLACE TRIGGER ${triggerName}
            BEFORE INSERT ON ${table.name}
            FOR EACH ROW
            BEGIN
              IF :NEW.${table.idColumn} IS NULL THEN
                SELECT ${table.seqName}.NEXTVAL INTO :NEW.${table.idColumn} FROM DUAL;
              END IF;
            END;
          `;

          await connection.execute(triggerSql, {}, { autoCommit: true });
          log(colors.green, `✅ Trigger ${triggerName} creado`);
        } else {
          log(colors.green, `✅ Trigger ${triggerName} ya existe`);
        }
      } catch (err) {
        if (err.errorNum === 955 || err.message.includes('already exists')) {
          // Objeto ya existe, ignorar
        } else {
          log(colors.red, `❌ Error en ${table.name}: ${err.message}`);
        }
      }
    }

    // ====================================================================
    // 3. VERIFICACIÓN FINAL
    // ====================================================================
    log(colors.white, '\n═══════════════════════════════════════════════════════════');
    log(colors.green, '✅ 3. VERIFICACIÓN FINAL');
    log(colors.white, '═══════════════════════════════════════════════════════════\n');

    const finalUserCount = await connection.execute(
      `SELECT COUNT(*) as total FROM usuarios`
    );
    log(colors.green, `✅ Usuarios finales: ${finalUserCount.rows[0].TOTAL}`);

    const seqCount = await connection.execute(
      `SELECT COUNT(*) as total FROM user_sequences`
    );
    log(colors.green, `✅ Secuencias creadas: ${seqCount.rows[0].TOTAL}`);

    const triggerCount = await connection.execute(
      `SELECT COUNT(*) as total FROM user_triggers`
    );
    log(colors.green, `✅ Triggers creados: ${triggerCount.rows[0].TOTAL}`);

    log(colors.green, '\n🎉 BASE DE DATOS REPARADA Y LISTA PARA TESTING\n');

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

fixDatabase();
