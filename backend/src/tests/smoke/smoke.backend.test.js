import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../../../app.js';
import { initDatabase, isInMemoryTestDb } from '../../config/database.js';
import { env } from '../../config/env.js';
import { Task, User, sequelize } from '../../models/index.js';
import {
  validateLoginPayload,
  validateRegisterPayload,
} from '../../utils/authValidator.js';
import {
  computeTaskStats,
  validateTaskPayload,
} from '../../utils/taskValidator.js';

/**
 * Suite Smoke Testing Backend (Pertemuan 7 — Testing Tools: Vitest).
 * Memverifikasi kesiapan environment pengujian terisolasi (pg-mem),
 * validasi inti backend, perhitungan statistik, kesehatan server,
 * dan respons endpoint REST API kritikal aplikasi Tuntasin.
 */
describe('Smoke Testing Backend — Tuntasin (ST-01 s.d. ST-08)', () => {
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

  it('ST-01: memverifikasi environment test terisolasi (pg-mem) dan endpoint health check (200)', async () => {
    expect(env.nodeEnv).toBe('test');
    expect(isInMemoryTestDb()).toBe(true);

    const rootRes = await request(app).get('/');
    expect(rootRes.status).toBe(200);
    expect(rootRes.body.success).toBe(true);

    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.success).toBe(true);
    expect(healthRes.body.data).toMatchObject({
      status: 'OK',
      app: 'Tuntasin API',
      database: 'connected',
    });
  });

  it('ST-02: memverifikasi validasi data tugas backend untuk input valid dan tidak valid', () => {
    const valid = validateTaskPayload({
      title: '  Menyusun laporan pengujian Pertemuan 7  ',
      description: '  Fokus pada instalasi dan konfigurasi Vitest  ',
      priority: 'HIGH',
      due_date: '2026-12-25',
    });
    expect(valid.isValid).toBe(true);
    expect(valid.sanitized).toEqual({
      title: 'Menyusun laporan pengujian Pertemuan 7',
      description: 'Fokus pada instalasi dan konfigurasi Vitest',
      priority: 'HIGH',
      due_date: '2026-12-25',
      status: 'PENDING',
    });

    const invalid = validateTaskPayload({
      title: '   ',
      priority: 'URGENT',
    });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('ST-03: memverifikasi validasi autentikasi backend (registrasi @gmail.com, password kuat, dan login)', () => {
    const validRegister = validateRegisterPayload({
      name: 'Akmal Hidayat',
      email: 'Akmal.Smoke@Gmail.com',
      password: 'Password123!',
    });
    expect(validRegister.isValid).toBe(true);
    expect(validRegister.sanitized.email).toBe('akmal.smoke@gmail.com');

    const invalidRegister = validateRegisterPayload({
      name: 'Akmal',
      email: 'akmal@yahoo.com',
      password: 'lemah',
    });
    expect(invalidRegister.isValid).toBe(false);
    expect(invalidRegister.errors.length).toBeGreaterThanOrEqual(2);

    const validLogin = validateLoginPayload({
      email: 'akmal.smoke@gmail.com',
      password: 'Password123!',
    });
    expect(validLogin.isValid).toBe(true);
  });

  it('ST-04: memverifikasi perhitungan statistik dashboard backend (total, pending, completed, highPriority)', () => {
    const sampleTasks = [
      { id: 1, status: 'PENDING', priority: 'HIGH' },
      { id: 2, status: 'COMPLETED', priority: 'HIGH' },
      { id: 3, status: 'PENDING', priority: 'LOW' },
    ];

    expect(computeTaskStats(sampleTasks)).toEqual({
      total: 3,
      pending: 2,
      completed: 1,
      highPriority: 2,
    });
    expect(computeTaskStats([])).toEqual({
      total: 0,
      pending: 0,
      completed: 0,
      highPriority: 0,
    });
  });

  it('ST-05: memverifikasi alur autentikasi API (POST /auth/register, POST /auth/login, GET /auth/me)', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Smoke Tester',
      email: 'smoketester@gmail.com',
      password: 'Password123!',
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.success).toBe(true);
    expect(regRes.body.data.token).toBeTypeOf('string');
    expect(regRes.body.data.user.password_hash).toBeUndefined();

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'smoketester@gmail.com',
      password: 'Password123!',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.token).toBeTypeOf('string');

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('smoketester@gmail.com');
  });

  it('ST-06: memverifikasi proteksi endpoint tugas tanpa token atau token tidak valid (401)', async () => {
    const noTokenTasks = await request(app).get('/api/tasks');
    expect(noTokenTasks.status).toBe(401);
    expect(noTokenTasks.body.success).toBe(false);

    const invalidTokenStats = await request(app)
      .get('/api/tasks/stats')
      .set('Authorization', 'Bearer token-tidak-valid');
    expect(invalidTokenStats.status).toBe(401);
    expect(invalidTokenStats.body.success).toBe(false);
  });

  it('ST-07: memverifikasi siklus CRUD dasar endpoint /api/tasks (POST, GET, PATCH status, DELETE)', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Smoke CRUD User',
      email: 'smokecrud@gmail.com',
      password: 'Password123!',
    });
    const token = regRes.body.data.token;

    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Verifikasi Smoke Test API',
        description: 'Uji alur dasar CRUD pada pg-mem',
        priority: 'HIGH',
        due_date: '2026-12-26',
      });
    expect(createRes.status).toBe(201);
    const taskId = createRes.body.data.id;

    const listRes = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);

    const statusRes = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'COMPLETED' });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.status).toBe('COMPLETED');

    const deleteRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.data).toEqual({ id: taskId });
  });

  it('ST-08: memverifikasi konsistensi respons endpoint GET /api/tasks/stats', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Smoke Stats User',
      email: 'smokestats@gmail.com',
      password: 'Password123!',
    });
    const token = regRes.body.data.token;

    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Tugas Prioritas Tinggi', priority: 'HIGH', status: 'PENDING' });

    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Tugas Selesai', priority: 'MEDIUM', status: 'COMPLETED' });

    const statsRes = await request(app)
      .get('/api/tasks/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(statsRes.status).toBe(200);
    expect(statsRes.body.success).toBe(true);
    expect(statsRes.body.data).toEqual({
      total: 2,
      pending: 1,
      completed: 1,
      highPriority: 1,
    });
  });
});
