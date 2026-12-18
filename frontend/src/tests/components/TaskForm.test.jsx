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

  it('CT-02: input menampilkan nilai judul, memilih prioritas & tanggal kalender modern, lalu mengirim saat submit', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn().mockResolvedValue();

    render(<TaskForm onSubmit={handleSubmit} onCancel={vi.fn()} />);

    const titleInput = screen.getByLabelText(/Judul Tugas/i);
    const descInput = screen.getByLabelText(/Deskripsi/i);

    await user.type(titleInput, 'Mengerjakan tugas pengujian perangkat lunak');
    await user.type(descInput, 'Fokus pada Vitest dan RTL');

    // Pilih prioritas HIGH via CustomSelect
    await user.click(screen.getByLabelText(/Prioritas/i));
    await user.click(screen.getByRole('option', { name: /Tinggi \(HIGH\)/i }));

    // Pilih tanggal hari ini via DatePicker modern
    await user.click(screen.getByLabelText(/Deadline/i));
    await user.click(screen.getByRole('button', { name: /Hari Ini/i }));

    expect(titleInput).toHaveValue(
      'Mengerjakan tugas pengujian perangkat lunak'
    );

    await user.click(screen.getByRole('button', { name: /Simpan Tugas/i }));

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    const submittedPayload = handleSubmit.mock.calls[0][0];
    expect(submittedPayload.title).toBe(
      'Mengerjakan tugas pengujian perangkat lunak'
    );
    expect(submittedPayload.description).toBe('Fokus pada Vitest dan RTL');
    expect(submittedPayload.priority).toBe('HIGH');
    expect(submittedPayload.due_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(submittedPayload.status).toBe('PENDING');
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
    expect(screen.getByLabelText(/Prioritas/i)).toHaveTextContent(
      /Tinggi \(HIGH\)/i
    );
    expect(screen.getByLabelText(/Status Tugas/i)).toHaveTextContent(
      /Selesai \(COMPLETED\)/i
    );
    expect(
      screen.getByRole('button', { name: /Simpan Perubahan/i })
    ).toBeInTheDocument();
  });
});
