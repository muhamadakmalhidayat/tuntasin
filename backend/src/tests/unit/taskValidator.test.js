import { describe, expect, it } from 'vitest';
import {
  computeTaskStats,
  filterTasks,
  isValidDateString,
  isValidPriority,
  isValidStatus,
  parsePositiveIntegerId,
  validateFilterQuery,
  validateStatusPayload,
  validateTaskPayload,
} from '../../utils/taskValidator.js';

describe('Backend Unit Tests — Validasi & Logika Tugas (UT-01 s.d. UT-09)', () => {
  it('UT-01: menolak tugas apabila judul kosong atau hanya berisi spasi', () => {
    const emptyResult = validateTaskPayload({ title: '', priority: 'HIGH' });
    const whitespaceResult = validateTaskPayload({
      title: '     ',
      priority: 'HIGH',
    });

    expect(emptyResult.isValid).toBe(false);
    expect(emptyResult.errors[0]).toMatch(/judul/i);
    expect(whitespaceResult.isValid).toBe(false);
  });

  it('UT-02: menerima tugas dengan judul dan data yang valid', () => {
    const result = validateTaskPayload({
      title: '  Mengerjakan tugas pengujian perangkat lunak  ',
      description: 'Menyusun dokumen analisis pengujian',
      priority: 'HIGH',
      due_date: '2026-12-25',
      status: 'PENDING',
    });

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.sanitized).toEqual({
      title: 'Mengerjakan tugas pengujian perangkat lunak',
      description: 'Menyusun dokumen analisis pengujian',
      priority: 'HIGH',
      due_date: '2026-12-25',
      status: 'PENDING',
    });
  });

  it('UT-03: menolak judul yang panjangnya melebihi 150 karakter', () => {
    const longTitle = 'A'.repeat(151);
    const result = validateTaskPayload({
      title: longTitle,
      priority: 'MEDIUM',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toMatch(/150/);
  });

  it('UT-04: menerima prioritas HIGH, MEDIUM, dan LOW', () => {
    expect(isValidPriority('HIGH')).toBe(true);
    expect(isValidPriority('MEDIUM')).toBe(true);
    expect(isValidPriority('LOW')).toBe(true);
  });

  it('UT-05: menolak prioritas yang tidak valid', () => {
    expect(isValidPriority('URGENT')).toBe(false);
    expect(isValidPriority('')).toBe(false);

    const result = validateTaskPayload({
      title: 'Belajar Sequelize',
      priority: 'URGENT',
    });
    expect(result.isValid).toBe(false);
    expect(result.errors.some((e) => /prioritas/i.test(e))).toBe(true);
  });

  it('UT-06: memvalidasi perubahan status PENDING ke COMPLETED', () => {
    expect(isValidStatus('PENDING')).toBe(true);
    expect(isValidStatus('COMPLETED')).toBe(true);
    expect(isValidStatus('DONE')).toBe(false);

    const statusUpdate = validateStatusPayload({ status: 'COMPLETED' });
    expect(statusUpdate.isValid).toBe(true);
    expect(statusUpdate.sanitized.status).toBe('COMPLETED');

    const invalidUpdate = validateStatusPayload({ status: 'CANCELLED' });
    expect(invalidUpdate.isValid).toBe(false);
  });

  it('UT-07: memfilter tugas berdasarkan status COMPLETED dan prioritas', () => {
    const tasks = [
      { id: 1, title: 'Tugas A', status: 'PENDING', priority: 'HIGH' },
      { id: 2, title: 'Tugas B', status: 'COMPLETED', priority: 'MEDIUM' },
      { id: 3, title: 'Tugas C', status: 'COMPLETED', priority: 'HIGH' },
    ];

    const completedOnly = filterTasks(tasks, { status: 'COMPLETED' });
    expect(completedOnly).toHaveLength(2);
    expect(completedOnly.every((t) => t.status === 'COMPLETED')).toBe(true);

    const completedHigh = filterTasks(tasks, {
      status: 'COMPLETED',
      priority: 'HIGH',
    });
    expect(completedHigh).toHaveLength(1);
    expect(completedHigh[0].id).toBe(3);
  });

  it('UT-08: mencari tugas berdasarkan kata kunci judul (case-insensitive)', () => {
    const tasks = [
      { id: 1, title: 'Mengerjakan tugas pengujian perangkat lunak' },
      { id: 2, title: 'Membaca materi kuliah' },
      { id: 3, title: 'Menyiapkan presentasi Pengujian' },
    ];

    const found = filterTasks(tasks, { search: 'PENGUJIAN' });
    expect(found).toHaveLength(2);
    expect(found.map((t) => t.id)).toEqual([1, 3]);
  });

  it('UT-09: menghitung statistik total, pending, completed, dan prioritas HIGH', () => {
    const tasks = [
      { id: 1, status: 'PENDING', priority: 'HIGH' },
      { id: 2, status: 'COMPLETED', priority: 'MEDIUM' },
      { id: 3, status: 'PENDING', priority: 'LOW' },
      { id: 4, status: 'COMPLETED', priority: 'HIGH' },
    ];

    expect(computeTaskStats(tasks)).toEqual({
      total: 4,
      pending: 2,
      completed: 2,
      highPriority: 2,
    });
  });

  describe('Validasi tambahan (tanggal, ID, query filter, payload edge cases)', () => {
    it('memvalidasi tanggal YYYY-MM-DD termasuk tanggal kalender yang salah', () => {
      expect(isValidDateString('2026-12-25')).toBe(true);
      expect(isValidDateString('2026-02-30')).toBe(false);
      expect(isValidDateString('25-12-2026')).toBe(false);

      const badDate = validateTaskPayload({
        title: 'Tugas',
        priority: 'LOW',
        due_date: '2026-02-30',
      });
      expect(badDate.isValid).toBe(false);
    });

    it('mem-parsing ID bilangan bulat positif dengan benar', () => {
      expect(parsePositiveIntegerId('12')).toBe(12);
      expect(parsePositiveIntegerId(5)).toBe(5);
      expect(parsePositiveIntegerId('0')).toBeNull();
      expect(parsePositiveIntegerId('-3')).toBeNull();
      expect(parsePositiveIntegerId('abc')).toBeNull();
    });

    it('memvalidasi query filter status dan prioritas', () => {
      expect(
        validateFilterQuery({
          search: ' kuliah ',
          status: 'PENDING',
          priority: 'HIGH',
        })
      ).toEqual({
        isValid: true,
        errors: [],
        filters: { search: 'kuliah', status: 'PENDING', priority: 'HIGH' },
      });

      const invalidQuery = validateFilterQuery({
        status: 'INVALID',
        priority: 'NONE',
      });
      expect(invalidQuery.isValid).toBe(false);
      expect(invalidQuery.errors).toHaveLength(2);
    });

    it('menolak payload non-objek dan deskripsi non-string', () => {
      expect(validateTaskPayload(null).isValid).toBe(false);
      expect(
        validateTaskPayload({
          title: 'Tugas',
          description: 12345,
          priority: 'LOW',
        }).isValid
      ).toBe(false);
    });
  });
});
