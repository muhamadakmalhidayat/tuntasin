import { describe, expect, it } from 'vitest';
import {
  calculateTaskStats,
  filterTasks,
  formatDateTime,
  formatDueDate,
  isTaskOverdue,
  isValidDateString,
  isValidPriority,
  isValidStatus,
  toggleTaskStatus,
  validateTaskInput,
} from '../../utils/taskUtils';

describe('Frontend Unit Tests — taskUtils (UT-01 s.d. UT-09)', () => {
  it('UT-01: validasi gagal jika judul tugas kosong atau hanya spasi', () => {
    const empty = validateTaskInput({ title: '', priority: 'HIGH' });
    const spaces = validateTaskInput({ title: '   ', priority: 'MEDIUM' });

    expect(empty.isValid).toBe(false);
    expect(empty.errors.title).toBeDefined();
    expect(spaces.isValid).toBe(false);
    expect(spaces.errors.title).toBeDefined();
  });

  it('UT-02: validasi berhasil jika judul dan input lain valid', () => {
    const result = validateTaskInput({
      title: 'Mengerjakan tugas pengujian perangkat lunak',
      description: 'Vitest + RTL',
      priority: 'HIGH',
      due_date: '2026-12-25',
      status: 'PENDING',
    });

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('UT-03: validasi gagal jika judul lebih dari 150 karakter', () => {
    const result = validateTaskInput({
      title: 'T'.repeat(151),
      priority: 'LOW',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.title).toMatch(/150/);
  });

  it('UT-04: nilai prioritas HIGH (serta MEDIUM dan LOW) diterima', () => {
    expect(isValidPriority('HIGH')).toBe(true);
    expect(isValidPriority('MEDIUM')).toBe(true);
    expect(isValidPriority('LOW')).toBe(true);
  });

  it('UT-05: prioritas tidak valid menyebabkan validasi gagal', () => {
    expect(isValidPriority('CRITICAL')).toBe(false);
    const result = validateTaskInput({
      title: 'Belajar React',
      priority: 'CRITICAL',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.priority).toBeDefined();
  });

  it('UT-06: status PENDING berubah menjadi COMPLETED dan sebaliknya', () => {
    expect(toggleTaskStatus('PENDING')).toBe('COMPLETED');
    expect(toggleTaskStatus('COMPLETED')).toBe('PENDING');
    expect(isValidStatus('PENDING')).toBe(true);
    expect(isValidStatus('COMPLETED')).toBe(true);
    expect(isValidStatus('OTHER')).toBe(false);
  });

  it('UT-07: filter status COMPLETED hanya menampilkan tugas yang selesai', () => {
    const tasks = [
      { id: 1, title: 'Tugas 1', status: 'PENDING', priority: 'HIGH' },
      { id: 2, title: 'Tugas 2', status: 'COMPLETED', priority: 'MEDIUM' },
      { id: 3, title: 'Tugas 3', status: 'COMPLETED', priority: 'LOW' },
    ];

    const result = filterTasks(tasks, { status: 'COMPLETED' });
    expect(result).toHaveLength(2);
    expect(result.every((item) => item.status === 'COMPLETED')).toBe(true);
  });

  it('UT-08: pencarian judul menemukan tugas sesuai kata kunci', () => {
    const tasks = [
      {
        id: 1,
        title: 'Mengerjakan tugas pengujian perangkat lunak',
        status: 'PENDING',
        priority: 'HIGH',
      },
      {
        id: 2,
        title: 'Membaca materi kuliah',
        status: 'COMPLETED',
        priority: 'MEDIUM',
      },
    ];

    const found = filterTasks(tasks, { search: 'pengujian' });
    expect(found).toHaveLength(1);
    expect(found[0].id).toBe(1);
  });

  it('UT-09: menghitung total, pending, completed, highPriority, dan persentase', () => {
    const tasks = [
      { id: 1, status: 'PENDING', priority: 'HIGH' },
      { id: 2, status: 'COMPLETED', priority: 'MEDIUM' },
      { id: 3, status: 'PENDING', priority: 'LOW' },
      { id: 4, status: 'COMPLETED', priority: 'HIGH' },
    ];

    expect(calculateTaskStats(tasks)).toEqual({
      total: 4,
      pending: 2,
      completed: 2,
      highPriority: 2,
      completionRate: 50,
    });
    expect(calculateTaskStats([]).completionRate).toBe(0);
  });

  describe('Utilitas tanggal dan deteksi keterlambatan', () => {
    it('memvalidasi dan memformat tanggal deadline dengan benar', () => {
      expect(isValidDateString('2026-12-25')).toBe(true);
      expect(isValidDateString('2026-02-30')).toBe(false);
      expect(formatDueDate('2026-12-25')).toContain('2026');
      expect(formatDueDate(null)).toBeNull();
      expect(formatDateTime(null)).toBe('-');
      expect(formatDateTime('2026-12-18T10:00:00Z')).not.toBe('-');
    });

    it('mendeteksi tugas terlambat hanya jika PENDING dan lewat tenggat', () => {
      const refDate = new Date(2026, 11, 20); // 20 Des 2026
      expect(
        isTaskOverdue({ status: 'PENDING', due_date: '2026-12-18' }, refDate)
      ).toBe(true);
      expect(
        isTaskOverdue({ status: 'COMPLETED', due_date: '2026-12-18' }, refDate)
      ).toBe(false);
      expect(
        isTaskOverdue({ status: 'PENDING', due_date: '2026-12-25' }, refDate)
      ).toBe(false);
      expect(isTaskOverdue({ status: 'PENDING', due_date: null }, refDate)).toBe(
        false
      );
    });
  });
});
