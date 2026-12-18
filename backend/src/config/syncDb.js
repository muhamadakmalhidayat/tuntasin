import { initDatabase, sequelize } from './database.js';
import '../models/index.js';

const runSync = async () => {
  try {
    await initDatabase();
    console.log('[DB Sync] Tabel tasks dan constraint berhasil disinkronkan.');
  } catch (error) {
    console.error('[DB Sync Error]', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

runSync();
