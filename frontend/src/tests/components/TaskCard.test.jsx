import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TaskCard from '../../components/TaskCard';

const sampleTask = {
  id: 1,
  title: 'Mengerjakan tugas pengujian perangkat lunak',
  description: 'Menyusun unit test dan component test Vitest',
  priority: 'HIGH',
  due_date: '2026-12-25',
  status: 'PENDING',
};

describe('Component Tests — TaskCard (CT-03 & CT-04)', () => {
  it('CT-03: merender judul, deskripsi, prioritas, deadline, dan status tugas', () => {
    render(
      <TaskCard
        task={sampleTask}
        selected={false}
        onToggleSelect={vi.fn()}
        onToggleStatus={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onViewDetail={vi.fn()}
      />
    );

    expect(
      screen.getByText('Mengerjakan tugas pengujian perangkat lunak')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Menyusun unit test dan component test Vitest')
    ).toBeInTheDocument();
    expect(screen.getByText('HIGH')).toBeInTheDocument();
    expect(screen.getByText('PENDING')).toBeInTheDocument();
    expect(screen.getByText(/25 Des 2026/i)).toBeInTheDocument();
  });

  it('CT-04: tombol lingkaran memilih tugas (onToggleSelect) dan tombol Tandai Selesai memanggil onToggleStatus', async () => {
    const user = userEvent.setup();
    const handleToggleSelect = vi.fn();
    const handleToggleStatus = vi.fn();

    render(
      <TaskCard
        task={sampleTask}
        selected={false}
        onToggleSelect={handleToggleSelect}
        onToggleStatus={handleToggleStatus}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onViewDetail={vi.fn()}
      />
    );

    const selectCheckbox = screen.getByRole('checkbox', {
      name: /Pilih tugas Mengerjakan tugas pengujian perangkat lunak/i,
    });
    await user.click(selectCheckbox);
    expect(handleToggleSelect).toHaveBeenCalledWith(1);

    await user.click(screen.getByRole('button', { name: /Tandai Selesai/i }));
    expect(handleToggleStatus).toHaveBeenCalledTimes(1);
    expect(handleToggleStatus).toHaveBeenCalledWith(sampleTask);
  });

  it('memanggil callback detail, edit, dan hapus saat tombol aksi diklik', async () => {
    const user = userEvent.setup();
    const onViewDetail = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <TaskCard
        task={{ ...sampleTask, status: 'COMPLETED', due_date: null }}
        selected={true}
        onToggleSelect={vi.fn()}
        onToggleStatus={vi.fn()}
        onEdit={onEdit}
        onDelete={onDelete}
        onViewDetail={onViewDetail}
      />
    );

    expect(screen.getByText('COMPLETED')).toBeInTheDocument();
    expect(screen.getByText('Tanpa tenggat waktu')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).toBeChecked();

    await user.click(screen.getByRole('button', { name: /Lihat detail/i }));
    await user.click(screen.getByRole('button', { name: /^Edit /i }));
    await user.click(screen.getByRole('button', { name: /^Hapus /i }));

    expect(onViewDetail).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
