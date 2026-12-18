import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 z-50 sm:bottom-5 sm:left-auto sm:right-5 sm:w-full sm:max-w-sm"
    >
      <div
        className={`animate-toast-in relative overflow-hidden rounded-2xl border bg-white/95 shadow-2xl backdrop-blur-md ${
          isError
            ? 'border-rose-200/90 shadow-rose-900/10'
            : 'border-emerald-200/90 shadow-emerald-900/10'
        }`}
      >
        <div className="flex items-start gap-3 p-4">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isError
                ? 'bg-rose-100 text-rose-600'
                : 'bg-emerald-100 text-emerald-600'
            }`}
          >
            {isError ? (
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <p
              className={`text-xs font-bold uppercase tracking-wider ${
                isError ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {isError ? 'Terjadi Kesalahan' : 'Berhasil'}
            </p>
            <p className="mt-0.5 text-sm font-medium leading-snug text-slate-800">
              {toast.message}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup notifikasi"
            className="rounded-lg p-1.5 text-slate-400 transition-all duration-150 hover:bg-slate-100 hover:text-slate-600 active:scale-90"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Progress bar otomatis 3.5 detik */}
        <div className="h-1 w-full bg-slate-100">
          <div
            className={`animate-toast-progress h-full w-full ${
              isError
                ? 'bg-gradient-to-r from-rose-500 to-rose-400'
                : 'bg-gradient-to-r from-emerald-500 to-teal-400'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
