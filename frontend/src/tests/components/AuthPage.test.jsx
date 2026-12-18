import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AuthPage from '../../components/AuthPage';

describe('Component Tests — AuthPage (Login & Register)', () => {
  it('merender form login secara default dan memvalidasi input kosong', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn();

    render(<AuthPage onLogin={onLogin} onRegister={vi.fn()} />);

    expect(screen.getByText('Tuntasin')).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Masuk ke Tuntasin/i }));

    expect(screen.getByText(/Email wajib diisi/i)).toBeInTheDocument();
    expect(screen.getByText(/Password wajib diisi/i)).toBeInTheDocument();
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('mengirim data login yang valid ke handler onLogin', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn().mockResolvedValue();

    render(<AuthPage onLogin={onLogin} onRegister={vi.fn()} />);

    await user.type(screen.getByLabelText(/Email/i), 'akmal@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Masuk ke Tuntasin/i }));

    expect(onLogin).toHaveBeenCalledWith({
      email: 'akmal@example.com',
      password: 'password123',
    });
  });

  it('berpindah ke tab Daftar Akun dan mengirim registrasi yang valid', async () => {
    const user = userEvent.setup();
    const onRegister = vi.fn().mockResolvedValue();

    render(<AuthPage onLogin={vi.fn()} onRegister={onRegister} />);

    await user.click(screen.getByRole('tab', { name: /Daftar Akun/i }));

    await user.type(screen.getByLabelText(/Nama Lengkap/i), 'Muhamad Akmal');
    await user.type(screen.getByLabelText(/Email/i), 'akmal@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'password123');
    await user.type(
      screen.getByLabelText(/Konfirmasi Password/i),
      'password123'
    );

    await user.click(screen.getByRole('button', { name: /Daftar Sekarang/i }));

    expect(onRegister).toHaveBeenCalledWith({
      name: 'Muhamad Akmal',
      email: 'akmal@example.com',
      password: 'password123',
    });
  });

  it('menampilkan pesan error server jika login ditolak', async () => {
    const user = userEvent.setup();
    const onLogin = vi
      .fn()
      .mockRejectedValue(new Error('Email atau password salah'));

    render(<AuthPage onLogin={onLogin} onRegister={vi.fn()} />);

    await user.type(screen.getByLabelText(/Email/i), 'akmal@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'salah123');
    await user.click(screen.getByRole('button', { name: /Masuk ke Tuntasin/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email atau password salah'
    );
  });

  it('menampilkan initialNotice, toggle lihat/sembunyikan password, dan validasi form daftar', async () => {
    const user = userEvent.setup();
    render(
      <AuthPage
        onLogin={vi.fn()}
        onRegister={vi.fn()}
        initialNotice="Sesi Anda telah berakhir."
      />
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      'Sesi Anda telah berakhir.'
    );

    const passwordInput = screen.getByLabelText(/^Password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');
    await user.click(
      screen.getByRole('button', { name: /Tampilkan password/i })
    );
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('tab', { name: /Daftar Akun/i }));
    await user.click(screen.getByRole('button', { name: /Daftar Sekarang/i }));
    expect(screen.getByText(/Nama lengkap wajib diisi/i)).toBeInTheDocument();
  });
});
