import { AlertTriangle } from 'lucide-react';

export default function DeleteDialog({
  isOpen,
  taskTitle = '',
  onConfirm,
  onCancel,
  isDeleting = false,
}) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="animate-modal-in w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="delete-dialog-title"
              className="text-lg font-bold text-slate-900"
            >
              Hapus Tugas?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Apakah Anda yakin ingin menghapus tugas{' '}
              {taskTitle ? (
                <strong className="font-semibold text-slate-900">
                  &ldquo;{taskTitle}&rdquo;
                </strong>
              ) : (
                'ini'
              )}
              ? Tindakan ini tidak dapat dibatalkan.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-150 hover:bg-slate-50 active:scale-[0.97] disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-rose-600/20 transition-all duration-150 hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 active:scale-[0.97] disabled:opacity-60"
          >
            {isDeleting ? 'Menghapus...' : 'Ya, Hapus Tugas'}
          </button>
        </div>
      </div>
    </div>
  );
}
