import bcrypt from 'bcryptjs';
import { initDatabase, sequelize } from './database.js';
import { Task, User } from '../models/index.js';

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

    let demoUser = await User.findOne({
      where: { email: 'demo@tuntasin.app' },
    });

    if (!demoUser) {
      const passwordHash = await bcrypt.hash('demo12345', 10);
      demoUser = await User.create({
        name: 'Pengguna Demo',
        email: 'demo@tuntasin.app',
        password_hash: passwordHash,
      });
      console.log(
        '[DB Seed] Akun demo dibuat (email: demo@tuntasin.app / pass: demo12345).'
      );
    }

    const userTaskCount = await Task.count({
      where: { user_id: demoUser.id },
    });

    if (userTaskCount === 0) {
      await Task.bulkCreate(
        sampleTasks.map((task) => ({ ...task, user_id: demoUser.id }))
      );
      console.log('[DB Seed] 3 contoh tugas untuk akun demo berhasil ditambahkan.');
    } else {
      console.log(
        `[DB Seed] Akun demo sudah memiliki ${userTaskCount} tugas, seed dilewati.`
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
