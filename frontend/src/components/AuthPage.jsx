import { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import {
  getPasswordCriteria,
  validateLoginInput,
  validateRegisterInput,
} from '../utils/authUtils';

export default function AuthPage({ onLogin, onRegister }) {
  const [mode, setMode] = useState('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === 'register';
  const passwordCriteria = getPasswordCriteria(formData.password);

  const criteriaItems = [
    { key: 'minLength', label: 'Min. 8 karakter', met: passwordCriteria.minLength },
    { key: 'hasUppercase', label: 'Huruf besar (A-Z)', met: passwordCriteria.hasUppercase },
    { key: 'hasLowercase', label: 'Huruf kecil (a-z)', met: passwordCriteria.hasLowercase },
    { key: 'hasNumber', label: 'Angka (0-9)', met: passwordCriteria.hasNumber },
    { key: 'hasSpecial', label: 'Simbol (!@#$...)', met: passwordCriteria.hasSpecial },
  ];

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setServerError('');
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) {
      setServerError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const validation = isRegister
      ? validateRegisterInput(formData)
      : validateLoginInput(formData);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegister) {
        await onRegister({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        });
      } else {
        await onLogin({
          email: formData.email.trim(),
          password: formData.password,
        });
      }
    } catch (error) {
      setServerError(
        error?.message ||
          'Terjadi kesalahan saat memproses autentikasi. Silakan coba lagi.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-5 sm:space-y-6">
        {/* Branding Tuntasin */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
            <CheckCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-3.5 text-2xl font-extrabold tracking-tight text-slate-900">
            Tuntasin
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Catat, Prioritaskan, Tuntaskan — ruang tugas pribadi Anda
          </p>
        </div>

        {/* Kartu Form Auth */}
        <div className="animate-modal-in rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-7">
          {/* Tab Masuk / Daftar */}
          <div
            role="tablist"
            aria-label="Pilih mode autentikasi"
            className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              onClick={() => switchMode('login')}
              className={`rounded-lg py-2 text-sm font-semibold transition-all duration-150 active:scale-[0.98] ${
                !isRegister
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              onClick={() => switchMode('register')}
              className={`rounded-lg py-2 text-sm font-semibold transition-all duration-150 active:scale-[0.98] ${
                isRegister
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Daftar Akun
            </button>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Contoh: Lionel Messi"
                    aria-invalid={Boolean(errors.name)}
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                      errors.name
                        ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/20'
                    }`}
                  />
                </div>
                {errors.name && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                    {errors.name}
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="nama@gmail.com"
                  aria-invalid={Boolean(errors.email)}
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                    errors.email
                      ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/20'
                  }`}
                />
              </div>
              {errors.email && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder={
                    isRegister
                      ? 'Min. 8 karakter (A-Z, a-z, 0-9, simbol)'
                      : 'Masukkan password'
                  }
                  aria-invalid={Boolean(errors.password)}
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                    errors.password
                      ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.password}
                </p>
              )}

              {isRegister && (
                <ul
                  aria-label="Syarat keamanan password"
                  className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 text-[11px]"
                >
                  {criteriaItems.map((item) => (
                    <li
                      key={item.key}
                      className={`flex items-center gap-1.5 font-medium transition-colors ${
                        item.met ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      <span
                        className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full ${
                          item.met
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-200 text-transparent'
                        }`}
                      >
                        <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                      </span>
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {isRegister && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-confirm-password"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      handleChange('confirmPassword', e.target.value)
                    }
                    placeholder="Ulangi password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                      errors.confirmPassword
                        ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/20'
                    }`}
                  />
                </div>
                {errors.confirmPassword && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all duration-150 hover:bg-indigo-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:scale-[0.97] disabled:opacity-60"
            >
              {isSubmitting
                ? 'Memproses...'
                : isRegister
                  ? 'Daftar Sekarang'
                  : 'Masuk ke Tuntasin'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
