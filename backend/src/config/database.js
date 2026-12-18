import { Sequelize } from 'sequelize';
import { env } from './env.js';

let memDbInstance = null;

/**
 * Membangun instance Sequelize sesuai environment:
 * - Production / Development: PostgreSQL (via DATABASE_URL atau DB_HOST/DB_NAME/dll).
 * - Test: PostgreSQL khusus testing (TEST_DATABASE_URL) jika tersedia,
 *   atau PostgreSQL in-memory terisolasi (pg-mem) agar testing tidak
 *   pernah menyentuh database development/production.
 */
const createSequelizeInstance = async () => {
  const isTest = env.nodeEnv === 'test';

  if (isTest && env.testDatabaseUrl) {
    return new Sequelize(env.testDatabaseUrl, {
      dialect: 'postgres',
      logging: false,
    });
  }

  if (isTest) {
    const { newDb } = await import('pg-mem');
    memDbInstance = newDb({ autoCreateForeignKeyIndices: true });
    const pgMemAdapter = memDbInstance.adapters.createPg();

    return new Sequelize('postgres://user:pass@localhost:5432/tuntasin_test', {
      dialect: 'postgres',
      dialectModule: pgMemAdapter,
      logging: false,
    });
  }

  const dialectOptions = env.dbSsl
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      }
    : {};

  if (env.databaseUrl) {
    return new Sequelize(env.databaseUrl, {
      dialect: 'postgres',
      logging: false,
      dialectOptions,
    });
  }

  return new Sequelize(env.dbName, env.dbUser, env.dbPassword, {
    host: env.dbHost,
    port: env.dbPort,
    dialect: 'postgres',
    logging: false,
    dialectOptions,
  });
};

export const sequelize = await createSequelizeInstance();

export const isInMemoryTestDb = () => Boolean(memDbInstance);

/**
 * Memastikan tabel dan CHECK constraint sesuai PRD Bagian 6.2 tersedia.
 */
export const initDatabase = async ({ force = false } = {}) => {
  await sequelize.authenticate();
  await sequelize.sync({ force });

  // Tambahkan CHECK constraint di PostgreSQL asli (pg-mem sudah mendukung constraint dasar via Sequelize)
  if (!isInMemoryTestDb()) {
    await sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'tasks_priority_check'
        ) THEN
          ALTER TABLE tasks
          ADD CONSTRAINT tasks_priority_check
          CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH'));
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'tasks_status_check'
        ) THEN
          ALTER TABLE tasks
          ADD CONSTRAINT tasks_status_check
          CHECK (status IN ('PENDING', 'COMPLETED'));
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'tasks_title_not_blank_check'
        ) THEN
          ALTER TABLE tasks
          ADD CONSTRAINT tasks_title_not_blank_check
          CHECK (LENGTH(TRIM(title)) > 0);
        END IF;
      END $$;
    `);
  }
};
