import { initDatabase, sequelize } from './database.js';
import { Task } from '../models/index.js';

const sampleTasks = [
  {
    title: 'Mengerjakan tugas pengujian perangkat lunak',
    description:
      'Menyusun skenario unit test, component test, dan integration test menggunakan Vitest.',
    priority: 'HIGH',
    due_date: '2026-12-25',
    status: 'PENDING',
  },
  {
    title: 'Membaca materi kuliah',
    description:
      'Mempelajari bab arsitektur REST API dan ORM Sequelize untuk persiapan kuis.',
    priority: 'MEDIUM',
    due_date: '2026-12-20',
    status: 'COMPLETED',
  },
  {
    title: 'Menyiapkan presentasi',
    description:
      'Merapikan slide demo aplikasi Tuntasin dan hasil pengujian code coverage.',
    priority: 'LOW',
    due_date: null,
    status: 'PENDING',
  },
];

const runSeed = async () => {
  try {
    await initDatabase();
    const existingCount = await Task.count();
    if (existingCount === 0) {
      await Task.bulkCreate(sampleTasks);
      console.log('[DB Seed] 3 contoh tugas dari PRD berhasil ditambahkan.');
    } else {
      console.log(
        `[DB Seed] Tabel tasks sudah berisi ${existingCount} data, seed dilewati.`
      );
    }
  } catch (error) {
    console.error('[DB Seed Error]', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

runSeed();
