import app from './app.js';
import { env } from './src/config/env.js';
import { initDatabase } from './src/config/database.js';
import './src/models/index.js';

const startServer = async () => {
  try {
    await initDatabase();
    console.log('[Database] Koneksi PostgreSQL dan sinkronisasi tabel berhasil.');

    app.listen(env.port, () => {
      console.log(
        `[Server] Tuntasin API aktif di http://localhost:${env.port} (${env.nodeEnv})`
      );
    });
  } catch (error) {
    console.error('[Startup Error] Gagal menjalankan server:', error.message);
    process.exit(1);
  }
};

startServer();
