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

  it('register membuat pengguna baru dan mengembalikan token JWT + profil aman (201)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Muhamad Akmal',
      email: 'akmal@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user).toMatchObject({
      name: 'Muhamad Akmal',
      email: 'akmal@example.com',
    });
    expect(res.body.data.user.password_hash).toBeUndefined();
  });

  it('register menolak email yang sudah terdaftar dengan status 409', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Akmal Satu',
      email: 'akmal@example.com',
      password: 'password123',
    });

    const duplicateRes = await request(app).post('/api/auth/register').send({
      name: 'Akmal Dua',
      email: 'AKMAL@example.com',
      password: 'password456',
    });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.success).toBe(false);
  });

  it('login berhasil dengan kredensial valid dan gagal (401) jika password salah', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Budi',
      email: 'budi@example.com',
      password: 'rahasia123',
    });

    const badPass = await request(app).post('/api/auth/login').send({
      email: 'budi@example.com',
      password: 'salah',
    });
    expect(badPass.status).toBe(401);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'budi@example.com',
      password: 'rahasia123',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.token).toBeTypeOf('string');

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('budi@example.com');
  });

  it('menolak akses ke /api/tasks tanpa token atau dengan token tidak valid (401)', async () => {
    const noToken = await request(app).get('/api/tasks');
    expect(noToken.status).toBe(401);

    const badToken = await request(app)
      .get('/api/tasks')
      .set('Authorization', 'Bearer token-palsu');
    expect(badToken.status).toBe(401);
  });

  it('memisahkan data tugas & statistik antar pengguna secara ketat', async () => {
    const userARes = await request(app).post('/api/auth/register').send({
      name: 'Pengguna A',
      email: 'usera@example.com',
      password: 'password123',
    });
    const userBRes = await request(app).post('/api/auth/register').send({
      name: 'Pengguna B',
      email: 'userb@example.com',
      password: 'password123',
    });

    const tokenA = userARes.body.data.token;
    const tokenB = userBRes.body.data.token;

    // Pengguna A membuat tugas
    const createdByA = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Tugas Rahasia A',
        priority: 'HIGH',
      });
    expect(createdByA.status).toBe(201);
    const taskAId = createdByA.body.data.id;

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

    // Pengguna B tidak bisa melihat, mengubah, atau menghapus tugas A
    const getByB = await request(app)
      .get(`/api/tasks/${taskAId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(getByB.status).toBe(404);

    const deleteByB = await request(app)
      .delete(`/api/tasks/${taskAId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(deleteByB.status).toBe(404);
  });
});
