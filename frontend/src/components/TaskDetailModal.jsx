import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import {
  PRIORITY_META,
  STATUS_META,
  formatDateTime,
  formatDueDate,
  isTaskOverdue,
} from '../utils/taskUtils';

export default function TaskDetailModal({
  task,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onToggleStatus,
}) {
  if (!isOpen || !task) return null;

  const isCompleted = task.status === 'COMPLETED';
  const priorityMeta = PRIORITY_META[task.priority] || PRIORITY_META.MEDIUM;
  const statusMeta = STATUS_META[task.status] || STATUS_META.PENDING;
  const formattedDue = formatDueDate(task.due_date);
  const overdue = isTaskOverdue(task);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-title"
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityMeta.badgeClass}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${priorityMeta.dotClass}`}
                />
                Prioritas {priorityMeta.label} ({priorityMeta.code})
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>
            <h2
              id="task-detail-title"
              className="text-xl font-bold leading-snug text-slate-900"
            >
              {task.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail tugas"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Deskripsi
            </h3>
            <p className="mt-1.5 whitespace-pre-wrap rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
              {task.description || 'Tidak ada deskripsi tambahan untuk tugas ini.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="text-xs font-semibold text-slate-400">Deadline</p>
              <p
                className={`mt-1 flex items-center gap-1.5 text-sm font-semibold ${
                  overdue ? 'text-rose-600' : 'text-slate-800'
                }`}
              >
                {overdue ? (
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                )}
                <span>
                  {formattedDue
                    ? `${formattedDue}${overdue ? ' (Terlambat)' : ''}`
                    : 'Tidak ditentukan'}
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="text-xs font-semibold text-slate-400">Dibuat Pada</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <span>{formatDateTime(task.created_at)}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onToggleStatus(task)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-150 active:scale-[0.97] ${
              isCompleted
                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{isCompleted ? 'Tandai Belum Selesai' : 'Tandai Selesai'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-700 transition-all duration-150 hover:bg-indigo-100 active:scale-[0.97]"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 transition-all duration-150 hover:bg-rose-100 active:scale-[0.97]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Hapus</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
