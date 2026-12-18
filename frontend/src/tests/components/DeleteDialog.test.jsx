import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DeleteDialog from '../../components/DeleteDialog';

describe('Component Tests — DeleteDialog (CT-05)', () => {
  it('CT-05: menampilkan dialog konfirmasi, judul tugas, dan tombol batal serta hapus', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <DeleteDialog
        isOpen={true}
        taskTitle="Menyiapkan presentasi"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Hapus Tugas?')).toBeInTheDocument();
    expect(screen.getByText(/Menyiapkan presentasi/)).toBeInTheDocument();

    const cancelButton = screen.getByRole('button', { name: /Batal/i });
    const confirmButton = screen.getByRole('button', {
      name: /Ya, Hapus Tugas/i,
    });

    expect(cancelButton).toBeInTheDocument();
    expect(confirmButton).toBeInTheDocument();

    await user.click(cancelButton);
    expect(onCancel).toHaveBeenCalledTimes(1);

    await user.click(confirmButton);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('tidak merender dialog apabila isOpen bernilai false', () => {
    render(
      <DeleteDialog
        isOpen={false}
        taskTitle="Tugas Tersembunyi"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
