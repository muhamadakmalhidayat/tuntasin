import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../../../app.js';
import { initDatabase } from '../../config/database.js';
import { Task, User, sequelize } from '../../models/index.js';

describe('Backend Integration Tests — Tuntasin REST API (IT-01 s.d. IT-10)', () => {
  let authToken = '';
  let userId = null;

  beforeAll(async () => {
    await initDatabase({ force: true });
  });

  beforeEach(async () => {
    await Task.destroy({ where: {} });
    await User.destroy({ where: {} });

    const registerRes = await request(app).post('/api/auth/register').send({
      name: 'Tester Tuntasin',
      email: 'tester@tuntasin.app',
      password: 'password123',
    });
    authToken = registerRes.body.data.token;
    userId = registerRes.body.data.user.id;
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it('IT-01: POST /api/tasks dengan data valid menyimpan tugas dan mengembalikan status 201', async () => {
    const payload = {
      title: 'Mengerjakan tugas pengujian perangkat lunak',
      description: 'Menyusun dokumen analisis pengujian',
      priority: 'HIGH',
      due_date: '2026-12-25',
      status: 'PENDING',
    };

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .send(payload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Tugas berhasil ditambahkan');
    expect(res.body.data).toMatchObject({
      title: payload.title,
      description: payload.description,
      priority: 'HIGH',
      due_date: '2026-12-25',
      status: 'PENDING',
      user_id: userId,
    });
    expect(res.body.data.id).toBeTypeOf('number');
  });

  it('IT-02: GET /api/tasks mengembalikan daftar tugas (termasuk pencarian dan filter)', async () => {
    await Task.bulkCreate([
      {
        user_id: userId,
        title: 'Mengerjakan tugas pengujian perangkat lunak',
        description: 'Unit & integration test',
        priority: 'HIGH',
        due_date: '2026-12-25',
        status: 'PENDING',
      },
      {
        user_id: userId,
        title: 'Membaca materi kuliah',
        description: null,
        priority: 'MEDIUM',
        due_date: '2026-12-20',
        status: 'COMPLETED',
      },
      {
        user_id: userId,
        title: 'Menyiapkan presentasi pengujian',
        description: 'Slide presentasi',
        priority: 'LOW',
        due_date: null,
        status: 'PENDING',
      },
    ]);

    const allRes = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`);
    expect(allRes.status).toBe(200);
    expect(allRes.body.success).toBe(true);
    expect(allRes.body.data).toHaveLength(3);

    // Filter status COMPLETED
    const completedRes = await request(app)
      .get('/api/tasks?status=COMPLETED')
      .set('Authorization', `Bearer ${authToken}`);
    expect(completedRes.status).toBe(200);
    expect(completedRes.body.data).toHaveLength(1);
    expect(completedRes.body.data[0].title).toBe('Membaca materi kuliah');

    // Pencarian + filter prioritas bersamaan
    const combinedRes = await request(app)
      .get('/api/tasks?search=pengujian&priority=HIGH&status=PENDING')
      .set('Authorization', `Bearer ${authToken}`);
    expect(combinedRes.status).toBe(200);
    expect(combinedRes.body.data).toHaveLength(1);
    expect(combinedRes.body.data[0].title).toBe(
      'Mengerjakan tugas pengujian perangkat lunak'
    );
  });

  it('IT-03: GET /api/tasks/:id untuk ID valid mengembalikan detail tugas (200)', async () => {
    const created = await Task.create({
      user_id: userId,
      title: 'Membaca materi kuliah',
      description: 'Bab 5 REST API',
      priority: 'MEDIUM',
      due_date: '2026-12-20',
      status: 'PENDING',
    });

    const res = await request(app)
      .get(`/api/tasks/${created.id}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(created.id);
    expect(res.body.data.title).toBe('Membaca materi kuliah');
  });

  it('IT-04: PUT /api/tasks/:id memperbarui data tugas dan menyimpannya ke database (200)', async () => {
    const created = await Task.create({
      user_id: userId,
      title: 'Tugas Lama',
      description: 'Deskripsi awal',
      priority: 'LOW',
      due_date: null,
      status: 'PENDING',
    });

    const res = await request(app)
      .put(`/api/tasks/${created.id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Tugas Diperbarui',
        description: 'Deskripsi baru',
        priority: 'HIGH',
        due_date: '2026-12-30',
        status: 'COMPLETED',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      id: created.id,
      title: 'Tugas Diperbarui',
      description: 'Deskripsi baru',
      priority: 'HIGH',
      due_date: '2026-12-30',
      status: 'COMPLETED',
    });

    const inDb = await Task.findByPk(created.id);
    expect(inDb.title).toBe('Tugas Diperbarui');
    expect(inDb.status).toBe('COMPLETED');
  });

  it('IT-05: PATCH /api/tasks/:id/status mengubah status tugas (200)', async () => {
    const created = await Task.create({
      user_id: userId,
      title: 'Latihan Vitest',
      priority: 'MEDIUM',
      status: 'PENDING',
    });

    const res = await request(app)
      .patch(`/api/tasks/${created.id}/status`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'COMPLETED' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('COMPLETED');

    const reverted = await request(app)
      .patch(`/api/tasks/${created.id}/status`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'PENDING' });
    expect(reverted.status).toBe(200);
    expect(reverted.body.data.status).toBe('PENDING');
  });

  it('IT-06: DELETE /api/tasks/:id menghapus tugas dari database (200)', async () => {
    const created = await Task.create({
      user_id: userId,
      title: 'Tugas untuk dihapus',
      priority: 'LOW',
      status: 'PENDING',
    });

    const delRes = await request(app)
      .delete(`/api/tasks/${created.id}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.success).toBe(true);
    expect(delRes.body.data).toEqual({ id: created.id });

    const checkRes = await request(app)
      .get(`/api/tasks/${created.id}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(checkRes.status).toBe(404);
  });

  it('IT-07: request dengan ID yang tidak tersedia mengembalikan 404', async () => {
    const getRes = await request(app)
      .get('/api/tasks/99999')
      .set('Authorization', `Bearer ${authToken}`);
    expect(getRes.status).toBe(404);
    expect(getRes.body.success).toBe(false);

    const putRes = await request(app)
      .put('/api/tasks/99999')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Tidak ada',
        priority: 'LOW',
        status: 'PENDING',
      });
    expect(putRes.status).toBe(404);

    const patchRes = await request(app)
      .patch('/api/tasks/99999/status')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'COMPLETED' });
    expect(patchRes.status).toBe(404);

    const delRes = await request(app)
      .delete('/api/tasks/99999')
      .set('Authorization', `Bearer ${authToken}`);
    expect(delRes.status).toBe(404);

    const unknownRoute = await request(app).get('/api/tidak-ada');
    expect(unknownRoute.status).toBe(404);
  });

  it('IT-08: POST/PUT/PATCH/GET dengan input tidak valid mengembalikan 400', async () => {
    const blankTitle = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: '   ', priority: 'HIGH' });
    expect(blankTitle.status).toBe(400);
    expect(blankTitle.body.success).toBe(false);

    const tooLongTitle = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: 'X'.repeat(151), priority: 'HIGH' });
    expect(tooLongTitle.status).toBe(400);

    const badPriority = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: 'Valid', priority: 'SUPER' });
    expect(badPriority.status).toBe(400);

    const badId = await request(app)
      .get('/api/tasks/bukan-angka')
      .set('Authorization', `Bearer ${authToken}`);
    expect(badId.status).toBe(400);

    const badFilter = await request(app)
      .get('/api/tasks?status=WRONG')
      .set('Authorization', `Bearer ${authToken}`);
    expect(badFilter.status).toBe(400);

    const badPut = await request(app)
      .put('/api/tasks/1')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: '', priority: 'INVALID' });
    expect(badPut.status).toBe(400);

    const badPatch = await request(app)
      .patch('/api/tasks/1/status')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'UNKNOWN' });
    expect(badPatch.status).toBe(400);

    const badJson = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .set('Content-Type', 'application/json')
      .send('{"title":');
    expect(badJson.status).toBe(400);
    expect(badJson.body.success).toBe(false);
  });

  it('IT-09: GET /api/tasks/stats mengembalikan statistik akurat sesuai isi database', async () => {
    await Task.bulkCreate([
      { user_id: userId, title: 'Tugas 1', priority: 'HIGH', status: 'PENDING' },
      { user_id: userId, title: 'Tugas 2', priority: 'MEDIUM', status: 'COMPLETED' },
      { user_id: userId, title: 'Tugas 3', priority: 'HIGH', status: 'COMPLETED' },
      { user_id: userId, title: 'Tugas 4', priority: 'LOW', status: 'PENDING' },
    ]);

    const res = await request(app)
      .get('/api/tasks/stats')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual({
      total: 4,
      pending: 2,
      completed: 2,
      highPriority: 2,
    });
  });

  it('IT-10: GET /api/health memberikan response sehat (200)', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('OK');
    expect(res.body.data.app).toBe('Tuntasin API');
  });
});
