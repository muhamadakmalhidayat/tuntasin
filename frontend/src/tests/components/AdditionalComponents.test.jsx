import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DatePicker from '../../components/DatePicker';
import FilterBar from '../../components/FilterBar';
import Header from '../../components/Header';
import TaskDetailModal from '../../components/TaskDetailModal';
import TaskList from '../../components/TaskList';
import Toast from '../../components/Toast';

describe('Component Tests Tambahan — FilterBar, TaskList, DatePicker, Detail, Header, Toast', () => {
  it('FilterBar memanggil handler pencarian, CustomSelect status & prioritas, dan reset', async () => {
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

    await user.click(screen.getByLabelText(/Filter berdasarkan status/i));
    await user.click(
      screen.getByRole('option', { name: /Selesai \(COMPLETED\)/i })
    );
    expect(onStatusChange).toHaveBeenCalledWith('COMPLETED');

    await user.click(screen.getByLabelText(/Filter berdasarkan prioritas/i));
    await user.click(screen.getByRole('option', { name: /Rendah \(LOW\)/i }));
    expect(onPriorityChange).toHaveBeenCalledWith('LOW');

    await user.click(screen.getByRole('button', { name: /Reset/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('TaskList merender empty state, filtered empty state, loading, serta Pilih Semua & aksi massal', async () => {
    const user = userEvent.setup();
    const onOpenCreate = vi.fn();
    const onResetFilters = vi.fn();
    const onToggleSelectAll = vi.fn();
    const onBulkComplete = vi.fn();
    const onClearSelection = vi.fn();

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

    const sampleTasks = [
      { id: 1, title: 'Tugas 1', priority: 'HIGH', status: 'PENDING' },
      { id: 2, title: 'Tugas 2', priority: 'LOW', status: 'PENDING' },
    ];

    rerender(
      <TaskList
        tasks={sampleTasks}
        loading={false}
        selectedIds={[1]}
        onToggleSelect={vi.fn()}
        onToggleSelectAll={onToggleSelectAll}
        onBulkComplete={onBulkComplete}
        onClearSelection={onClearSelection}
        onToggleStatus={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('1 dipilih')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Pilih Semua \(2\)/i }));
    expect(onToggleSelectAll).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole('button', {
        name: /Tandai semua tugas terpilih selesai/i,
      })
    );
    expect(onBulkComplete).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole('button', { name: /Batalkan semua pilihan/i })
    );
    expect(onClearSelection).toHaveBeenCalledTimes(1);
  });

  it('DatePicker membuka kalender modern, navigasi bulan, memilih tanggal, dan menghapus tanggal', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <DatePicker id="due" value="2026-12-25" onChange={onChange} />
    );

    expect(screen.getByText(/25 Des 2026/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Hapus tanggal deadline/i })
    );
    expect(onChange).toHaveBeenCalledWith('');

    await user.click(screen.getByRole('button', { name: /25 Des 2026/i }));
    expect(screen.getByText(/Desember 2026/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Bulan berikutnya/i }));
    expect(screen.getByText(/Januari 2027/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Bulan sebelumnya/i }));
    expect(screen.getByText(/Desember 2026/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '2026-12-20' }));
    expect(onChange).toHaveBeenCalledWith('2026-12-20');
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
          user={{ name: 'Lionel Messi', email: 'messi@gmail.com' }}
          onLogout={onLogout}
        />
        <Toast
          toast={{ message: 'Tugas berhasil ditambahkan', type: 'success' }}
          onClose={onCloseToast}
        />
      </>
    );

    expect(screen.getByText('Tuntasin')).toBeInTheDocument();
    expect(screen.getByText('Lionel Messi')).toBeInTheDocument();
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
