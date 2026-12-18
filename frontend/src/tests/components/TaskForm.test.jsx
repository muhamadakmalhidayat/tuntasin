import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TaskForm from '../../components/TaskForm';

describe('Component Tests — TaskForm (CT-01 & CT-02)', () => {
  it('CT-01: menampilkan seluruh field input form tugas dengan benar', () => {
    render(<TaskForm onSubmit={vi.fn()} onCancel={vi.fn()} />);

    expect(screen.getByText('Tambah Tugas Baru')).toBeInTheDocument();
    expect(screen.getByLabelText(/Judul Tugas/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Deskripsi/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Prioritas/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Deadline/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Status Tugas/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Simpan Tugas/i })
    ).toBeInTheDocument();
  });

  it('CT-02: input menampilkan nilai judul yang diketik dan mengirim data valid saat submit', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn().mockResolvedValue();

    render(<TaskForm onSubmit={handleSubmit} onCancel={vi.fn()} />);

    const titleInput = screen.getByLabelText(/Judul Tugas/i);
    const descInput = screen.getByLabelText(/Deskripsi/i);
    const prioritySelect = screen.getByLabelText(/Prioritas/i);
    const dueDateInput = screen.getByLabelText(/Deadline/i);

    await user.type(titleInput, 'Mengerjakan tugas pengujian perangkat lunak');
    await user.type(descInput, 'Fokus pada Vitest dan RTL');
    await user.selectOptions(prioritySelect, 'HIGH');
    await user.type(dueDateInput, '2026-12-25');

    expect(titleInput).toHaveValue(
      'Mengerjakan tugas pengujian perangkat lunak'
    );

    await user.click(screen.getByRole('button', { name: /Simpan Tugas/i }));

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(handleSubmit).toHaveBeenCalledWith({
      title: 'Mengerjakan tugas pengujian perangkat lunak',
      description: 'Fokus pada Vitest dan RTL',
      priority: 'HIGH',
      due_date: '2026-12-25',
      status: 'PENDING',
    });
  });

  it('menampilkan pesan error validasi jika judul kosong saat submit', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();

    render(<TaskForm onSubmit={handleSubmit} onCancel={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /Simpan Tugas/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      /Judul tugas wajib diisi/i
    );
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it('mengisi nilai awal dan menampilkan judul Edit Tugas saat mode edit', () => {
    render(
      <TaskForm
        initialData={{
          id: 7,
          title: 'Presentasi Akhir',
          description: 'Siapkan slide',
          priority: 'HIGH',
          due_date: '2026-12-28',
          status: 'COMPLETED',
        }}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.getByText('Edit Tugas')).toBeInTheDocument();
    expect(screen.getByLabelText(/Judul Tugas/i)).toHaveValue(
      'Presentasi Akhir'
    );
    expect(screen.getByLabelText(/Prioritas/i)).toHaveValue('HIGH');
    expect(screen.getByLabelText(/Status Tugas/i)).toHaveValue('COMPLETED');
    expect(
      screen.getByRole('button', { name: /Simpan Perubahan/i })
    ).toBeInTheDocument();
  });
});
