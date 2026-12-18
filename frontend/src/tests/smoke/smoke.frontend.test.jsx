import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AuthPage from '../../components/AuthPage';
import Dashboard from '../../components/Dashboard';
import TaskCard from '../../components/TaskCard';
import TaskForm from '../../components/TaskForm';
import {
  clearStoredAuth,
  getStoredAuth,
  saveStoredAuth,
  validateRegisterInput,
} from '../../utils/authUtils';
import { calculateTaskStats, validateTaskInput } from '../../utils/taskUtils';

/**
 * Suite Smoke Testing Frontend (Pertemuan 7 — Testing Tools: Vitest + RTL).
 * Memverifikasi kesiapan environment DOM virtual (jsdom), utilitas validasi
 * dan statistik sisi klien, serta rendering awal komponen React utama Tuntasin.
 */
describe('Smoke Testing Frontend — Tuntasin (ST-09 s.d. ST-14)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('ST-09: memverifikasi validasi form tugas sisi klien untuk input valid dan tidak valid', () => {
    const valid = validateTaskInput({
      title: 'Praktik Smoke Testing Frontend',
      priority: 'HIGH',
      due_date: '2026-12-25',
      status: 'PENDING',
    });
    expect(valid.isValid).toBe(true);
    expect(valid.errors).toEqual({});

    const invalid = validateTaskInput({
      title: ' ',
      priority: 'INVALID',
    });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.title).toBeDefined();
    expect(invalid.errors.priority).toBeDefined();

    const tooLong = validateTaskInput({
      title: 'X'.repeat(151),
      priority: 'LOW',
    });
    expect(tooLong.isValid).toBe(false);
    expect(tooLong.errors.title).toMatch(/150/);
  });

  it('ST-10: memverifikasi validasi registrasi klien dan penyimpanan sesi pada localStorage', () => {
    const invalidReg = validateRegisterInput({
      name: 'Akmal',
      email: 'akmal@outlook.com',
      password: 'Password123!',
      confirmPassword: 'Berbeda123!',
    });
    expect(invalidReg.isValid).toBe(false);
    expect(invalidReg.errors.email).toMatch(/@gmail\.com/i);
    expect(invalidReg.errors.confirmPassword).toBeDefined();

    saveStoredAuth({
      token: 'smoke-jwt-token',
      user: { id: 1, name: 'Akmal', email: 'akmal@gmail.com' },
    });
    expect(getStoredAuth()).toEqual({
      token: 'smoke-jwt-token',
      user: { id: 1, name: 'Akmal', email: 'akmal@gmail.com' },
    });

    clearStoredAuth();
    expect(getStoredAuth()).toBeNull();
  });

  it('ST-11: memverifikasi perhitungan statistik dan completionRate pada sisi klien', () => {
    const stats = calculateTaskStats([
      { id: 1, status: 'PENDING', priority: 'HIGH' },
      { id: 2, status: 'COMPLETED', priority: 'HIGH' },
      { id: 3, status: 'COMPLETED', priority: 'MEDIUM' },
      { id: 4, status: 'PENDING', priority: 'LOW' },
    ]);

    expect(stats).toEqual({
      total: 4,
      pending: 2,
      completed: 2,
      highPriority: 2,
      completionRate: 50,
    });
    expect(calculateTaskStats([]).completionRate).toBe(0);
  });

  it('ST-12: memverifikasi rendering awal komponen AuthPage (tab Masuk, Daftar Akun, dan input form)', () => {
    render(<AuthPage onLogin={vi.fn()} onRegister={vi.fn()} />);

    expect(screen.getByText('Tuntasin')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Masuk/i })).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: /Daftar Akun/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Masuk ke Tuntasin/i })
    ).toBeInTheDocument();
  });

  it('ST-13: memverifikasi rendering komponen Dashboard dengan ringkasan metrik dan persentase progres', () => {
    render(
      <Dashboard
        stats={{
          total: 8,
          pending: 3,
          completed: 5,
          highPriority: 2,
        }}
      />
    );

    expect(screen.getByTestId('stat-value-total')).toHaveTextContent('8');
    expect(screen.getByTestId('stat-value-pending')).toHaveTextContent('3');
    expect(screen.getByTestId('stat-value-completed')).toHaveTextContent('5');
    expect(screen.getByTestId('stat-value-high-priority')).toHaveTextContent(
      '2'
    );
    expect(screen.getByTestId('completion-rate')).toHaveTextContent(
      '63% (5/8 selesai)'
    );
  });

  it('ST-14: memverifikasi rendering komponen TaskForm dan TaskCard dengan elemen kritisnya', () => {
    const sampleTask = {
      id: 10,
      title: 'Audit Konfigurasi Vitest',
      description: 'Memeriksa setup backend dan frontend',
      priority: 'HIGH',
      due_date: '2026-12-25',
      status: 'PENDING',
    };

    render(
      <>
        <TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} />
        <TaskCard
          task={sampleTask}
          selected={false}
          onToggleSelect={vi.fn()}
          onToggleStatus={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
          onViewDetail={vi.fn()}
        />
      </>
    );

    expect(screen.getByText('Tambah Tugas Baru')).toBeInTheDocument();
    expect(screen.getByLabelText(/Judul Tugas/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Prioritas/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Simpan Tugas/i })
    ).toBeInTheDocument();

    expect(screen.getByText('Audit Konfigurasi Vitest')).toBeInTheDocument();
    expect(screen.getByText('HIGH')).toBeInTheDocument();
    expect(screen.getByText('PENDING')).toBeInTheDocument();
  });
});
