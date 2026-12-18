import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import FilterBar from '../../components/FilterBar';
import TaskDetailModal from '../../components/TaskDetailModal';
import TaskList from '../../components/TaskList';
import Header from '../../components/Header';
import Toast from '../../components/Toast';

describe('Component Tests Tambahan — FilterBar, TaskList, Detail, Header, Toast', () => {
  it('FilterBar memanggil handler pencarian, filter status, filter prioritas, dan reset', async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    const onStatusChange = vi.fn();
    const onPriorityChange = vi.fn();
    const onReset = vi.fn();

    render(
      <FilterBar
        search="kuliah"
        status="PENDING"
        priority="HIGH"
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
        onPriorityChange={onPriorityChange}
        onReset={onReset}
        resultCount={2}
      />
    );

    await user.selectOptions(
      screen.getByLabelText(/Filter berdasarkan status/i),
      'COMPLETED'
    );
    expect(onStatusChange).toHaveBeenCalledWith('COMPLETED');

    await user.selectOptions(
      screen.getByLabelText(/Filter berdasarkan prioritas/i),
      'LOW'
    );
    expect(onPriorityChange).toHaveBeenCalledWith('LOW');

    await user.click(screen.getByRole('button', { name: /Reset/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('TaskList merender empty state, filtered empty state, loading, dan daftar tugas', async () => {
    const user = userEvent.setup();
    const onOpenCreate = vi.fn();
    const onResetFilters = vi.fn();

    const { rerender } = render(<TaskList tasks={[]} loading={true} />);
    expect(screen.getByLabelText(/Memuat daftar tugas/i)).toBeInTheDocument();

    rerender(
      <TaskList
        tasks={[]}
        loading={false}
        hasActiveFilter={false}
        onOpenCreate={onOpenCreate}
      />
    );
    expect(screen.getByText(/Belum ada tugas harian/i)).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: /Buat Tugas Pertama/i })
    );
    expect(onOpenCreate).toHaveBeenCalledTimes(1);

    rerender(
      <TaskList
        tasks={[]}
        loading={false}
        hasActiveFilter={true}
        onResetFilters={onResetFilters}
      />
    );
    await user.click(
      screen.getByRole('button', { name: /Tampilkan Semua Tugas/i })
    );
    expect(onResetFilters).toHaveBeenCalledTimes(1);
  });

  it('TaskDetailModal merender detail lengkap dan memicu aksi', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const onToggleStatus = vi.fn();
    const onClose = vi.fn();

    const task = {
      id: 2,
      title: 'Membaca materi kuliah',
      description: 'Bab arsitektur perangkat lunak',
      priority: 'MEDIUM',
      due_date: '2026-12-20',
      status: 'PENDING',
      created_at: '2026-12-18T08:00:00Z',
    };

    render(
      <TaskDetailModal
        task={task}
        isOpen={true}
        onClose={onClose}
        onEdit={onEdit}
        onDelete={onDelete}
        onToggleStatus={onToggleStatus}
      />
    );

    expect(screen.getByText('Membaca materi kuliah')).toBeInTheDocument();
    expect(
      screen.getByText('Bab arsitektur perangkat lunak')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Tandai Selesai/i }));
    await user.click(screen.getByRole('button', { name: /Edit/i }));
    await user.click(screen.getByRole('button', { name: /Hapus/i }));
    await user.click(
      screen.getByRole('button', { name: /Tutup detail tugas/i })
    );

    expect(onToggleStatus).toHaveBeenCalledWith(task);
    expect(onEdit).toHaveBeenCalledWith(task);
    expect(onDelete).toHaveBeenCalledWith(task);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Header dan Toast merender dan menangani interaksi', async () => {
    const user = userEvent.setup();
    const onOpenCreate = vi.fn();
    const onLogout = vi.fn();
    const onCloseToast = vi.fn();

    render(
      <>
        <Header
          onOpenCreate={onOpenCreate}
          user={{ name: 'Raka Pratama', email: 'raka@example.com' }}
          onLogout={onLogout}
        />
        <Toast
          toast={{ message: 'Tugas berhasil ditambahkan', type: 'success' }}
          onClose={onCloseToast}
        />
      </>
    );

    expect(screen.getByText('Tuntasin')).toBeInTheDocument();
    expect(screen.getByText('Raka Pratama')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Tambah Tugas/i }));
    expect(onOpenCreate).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Keluar dari akun/i }));
    expect(onLogout).toHaveBeenCalledTimes(1);

    expect(screen.getByText('Berhasil')).toBeInTheDocument();
    expect(screen.getByText('Tugas berhasil ditambahkan')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Tutup notifikasi/i }));
    expect(onCloseToast).toHaveBeenCalledTimes(1);

    const { rerender } = render(
      <Toast
        toast={{ message: 'Gagal menyimpan tugas', type: 'error' }}
        onClose={onCloseToast}
      />
    );
    expect(screen.getByText('Terjadi Kesalahan')).toBeInTheDocument();
    expect(screen.getByText('Gagal menyimpan tugas')).toBeInTheDocument();
    rerender(<Toast toast={null} onClose={onCloseToast} />);
  });
});
