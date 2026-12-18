import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Muat .env dari folder backend agar tetap terbaca walau dijalankan dari root repo
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const parseBoolean = (value, defaultValue = false) => {
  if (value === undefined || value === '') return defaultValue;
  return String(value).toLowerCase() === 'true';
};

const databaseUrl = process.env.DATABASE_URL || '';

const inferDbSslDefault = () => {
  if (/sslmode=disable/i.test(databaseUrl)) return false;
  if (/sslmode=require/i.test(databaseUrl)) return true;
  if (/railway\.internal|localhost|127\.0\.0\.1/i.test(databaseUrl)) {
    return false;
  }
  if (/rlwy\.net/i.test(databaseUrl)) return true;
  return false;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  databaseUrl,
  testDatabaseUrl: process.env.TEST_DATABASE_URL || '',
  dbHost: process.env.DB_HOST || 'localhost',
  dbPort: Number(process.env.DB_PORT) || 5432,
  dbName: process.env.DB_NAME || 'taskflow_db',
  dbUser: process.env.DB_USER || 'postgres',
  dbPassword: process.env.DB_PASSWORD || 'postgres',
  dbSsl: parseBoolean(process.env.DB_SSL, inferDbSslDefault()),
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'test'
      ? 'tuntasin-test-jwt-secret'
      : 'tuntasin-dev-jwt-secret-ganti-di-production'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  frontendUrls: (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean),
};
