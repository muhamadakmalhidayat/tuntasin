import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../../../app.js';
import { initDatabase } from '../../config/database.js';
import { Task, User, sequelize } from '../../models/index.js';

describe('Backend Integration Tests — Autentikasi & Isolasi Data Pengguna', () => {
  beforeAll(async () => {
    await initDatabase({ force: true });
  });

  beforeEach(async () => {
    await Task.destroy({ where: {} });
    await User.destroy({ where: {} });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it('register membuat pengguna baru dengan @gmail.com & password kuat (201)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Lionel Messi',
      email: 'messi@gmail.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user).toMatchObject({
      name: 'Lionel Messi',
      email: 'messi@gmail.com',
    });
    expect(res.body.data.user.password_hash).toBeUndefined();
  });

  it('register menolak email non-@gmail.com atau password lemah (400) dan duplikat (409)', async () => {
    const nonGmail = await request(app).post('/api/auth/register').send({
      name: 'Budi Santoso',
      email: 'budi@yahoo.com',
      password: 'Password123!',
    });
    expect(nonGmail.status).toBe(400);

    const weakPass = await request(app).post('/api/auth/register').send({
      name: 'Budi Santoso',
      email: 'budi@gmail.com',
      password: 'password123',
    });
    expect(weakPass.status).toBe(400);

    await request(app).post('/api/auth/register').send({
      name: 'Raka Satu',
      email: 'raka@gmail.com',
      password: 'Password123!',
    });

    const duplicateRes = await request(app).post('/api/auth/register').send({
      name: 'Raka Dua',
      email: 'RAKA@gmail.com',
      password: 'Password456!',
    });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.success).toBe(false);
  });

  it('login berhasil dengan kredensial valid dan gagal (401) jika password salah', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Budi',
      email: 'budi@gmail.com',
      password: 'Password123!',
    });

    const badPass = await request(app).post('/api/auth/login').send({
      email: 'budi@gmail.com',
      password: 'salah',
    });
    expect(badPass.status).toBe(401);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'budi@gmail.com',
      password: 'Password123!',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.token).toBeTypeOf('string');

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('budi@gmail.com');
  });

  it('menolak akses ke /api/tasks tanpa token atau dengan token tidak valid (401)', async () => {
    const noToken = await request(app).get('/api/tasks');
    expect(noToken.status).toBe(401);

    const badToken = await request(app)
      .get('/api/tasks')
      .set('Authorization', 'Bearer token-palsu');
    expect(badToken.status).toBe(401);
  });

  it('memisahkan data tugas, bulk status, & statistik antar pengguna secara ketat', async () => {
    const userARes = await request(app).post('/api/auth/register').send({
      name: 'Pengguna A',
      email: 'usera@gmail.com',
      password: 'Password123!',
    });
    const userBRes = await request(app).post('/api/auth/register').send({
      name: 'Pengguna B',
      email: 'userb@gmail.com',
      password: 'Password123!',
    });

    const tokenA = userARes.body.data.token;
    const tokenB = userBRes.body.data.token;

    const createdByA1 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Tugas A1', priority: 'HIGH' });
    const createdByA2 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Tugas A2', priority: 'LOW' });
    const taskA1Id = createdByA1.body.data.id;
    const taskA2Id = createdByA2.body.data.id;

    // Bulk status oleh A
    const bulkRes = await request(app)
      .patch('/api/tasks/bulk-status')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ids: [taskA1Id, taskA2Id], status: 'COMPLETED' });
    expect(bulkRes.status).toBe(200);
    expect(bulkRes.body.data.updatedCount).toBe(2);

    // Pengguna B tidak melihat tugas A di daftar & statistik
    const listB = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(listB.status).toBe(200);
    expect(listB.body.data).toHaveLength(0);

    const statsB = await request(app)
      .get('/api/tasks/stats')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(statsB.body.data.total).toBe(0);

    // Pengguna B tidak bisa melihat atau menghapus tugas A
    const getByB = await request(app)
      .get(`/api/tasks/${taskA1Id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(getByB.status).toBe(404);

    const deleteByB = await request(app)
      .delete(`/api/tasks/${taskA1Id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(deleteByB.status).toBe(404);
  });
});
