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
    expect(screen.getByPlaceholderText('nama@gmail.com')).toBeInTheDocument();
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

    await user.type(screen.getByLabelText(/Email/i), 'messi@gmail.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /Masuk ke Tuntasin/i }));

    expect(onLogin).toHaveBeenCalledWith({
      email: 'messi@gmail.com',
      password: 'Password123!',
    });
  });

  it('berpindah ke tab Daftar Akun, menampilkan contoh Lionel Messi, dan mengirim registrasi valid', async () => {
    const user = userEvent.setup();
    const onRegister = vi.fn().mockResolvedValue();

    render(<AuthPage onLogin={vi.fn()} onRegister={onRegister} />);

    await user.click(screen.getByRole('tab', { name: /Daftar Akun/i }));

    expect(
      screen.getByPlaceholderText('Contoh: Lionel Messi')
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Syarat keamanan password/i)
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Nama Lengkap/i), 'Lionel Messi');
    await user.type(screen.getByLabelText(/Email/i), 'messi@gmail.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'Password123!');
    await user.type(
      screen.getByLabelText(/Konfirmasi Password/i),
      'Password123!'
    );

    await user.click(screen.getByRole('button', { name: /Daftar Sekarang/i }));

    expect(onRegister).toHaveBeenCalledWith({
      name: 'Lionel Messi',
      email: 'messi@gmail.com',
      password: 'Password123!',
    });
  });

  it('menampilkan pesan error server jika login ditolak', async () => {
    const user = userEvent.setup();
    const onLogin = vi
      .fn()
      .mockRejectedValue(new Error('Email atau password salah'));

    render(<AuthPage onLogin={onLogin} onRegister={vi.fn()} />);

    await user.type(screen.getByLabelText(/Email/i), 'messi@gmail.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'Salah123!');
    await user.click(screen.getByRole('button', { name: /Masuk ke Tuntasin/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email atau password salah'
    );
  });

  it('toggle lihat/sembunyikan password dan menampilkan validasi registrasi non-@gmail.com', async () => {
    const user = userEvent.setup();
    render(<AuthPage onLogin={vi.fn()} onRegister={vi.fn()} />);

    const passwordInput = screen.getByLabelText(/^Password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');
    await user.click(
      screen.getByRole('button', { name: /Tampilkan password/i })
    );
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('tab', { name: /Daftar Akun/i }));
    await user.type(screen.getByLabelText(/Nama Lengkap/i), 'Lionel Messi');
    await user.type(screen.getByLabelText(/Email/i), 'messi@yahoo.com');
    await user.click(screen.getByRole('button', { name: /Daftar Sekarang/i }));
    expect(
      screen.getByText(/Email harus menggunakan domain @gmail\.com/i)
    ).toBeInTheDocument();
  });
});
