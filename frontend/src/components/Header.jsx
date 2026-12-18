import { CheckCheck, LogOut, Plus, User } from 'lucide-react';

export default function Header({ onOpenCreate, user = null, onLogout = null }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-3 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 transition-transform duration-200 hover:scale-105 sm:h-10 sm:w-10">
            <CheckCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-xl">
              Tuntasin
            </h1>
            <p className="hidden text-xs font-medium text-slate-500 sm:block">
              Catat, Prioritaskan, Tuntaskan
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {user && (
            <div
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 sm:gap-2 sm:px-3"
              title={user.email}
            >
              <User className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
              <span className="max-w-[78px] truncate sm:max-w-[150px]">
                {user.name}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenCreate}
            aria-label="Tambah Tugas"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all duration-150 hover:bg-indigo-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:scale-[0.96] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden xs:inline sm:inline">Tambah</span>
            <span className="hidden sm:inline">Tugas</span>
          </button>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              aria-label="Keluar dari akun"
              title="Keluar"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition-all duration-150 hover:border-rose-200 hover:bg-rose-50/50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-slate-300 active:scale-[0.96] sm:px-3 sm:py-2.5 sm:text-sm"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
