import {
  AlertTriangle,
  Calendar,
  Check,
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  PRIORITY_META,
  STATUS_META,
  formatDueDate,
  isTaskOverdue,
} from '../utils/taskUtils';

export default function TaskCard({
  task,
  selected = false,
  onToggleSelect,
  onToggleStatus,
  onEdit,
  onDelete,
  onViewDetail,
  isUpdating = false,
}) {
  const isCompleted = task.status === 'COMPLETED';
  const priorityMeta = PRIORITY_META[task.priority] || PRIORITY_META.MEDIUM;
  const statusMeta = STATUS_META[task.status] || STATUS_META.PENDING;
  const formattedDueDate = formatDueDate(task.due_date);
  const overdue = isTaskOverdue(task);

  return (
    <article
      data-testid={`task-card-${task.id}`}
      className={`animate-card-in group rounded-2xl border bg-white p-3.5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
        selected
          ? 'border-indigo-400 bg-indigo-50/20 ring-2 ring-indigo-500/15'
          : isCompleted
            ? 'border-emerald-200/80 bg-emerald-50/20'
            : overdue
              ? 'border-rose-200 bg-white'
              : 'border-slate-200/80 hover:border-indigo-200'
      }`}
    >
      <div className="flex items-start gap-3 sm:gap-3.5">
        {/* Tombol Lingkaran untuk Memilih Tugas (Multi-Select) */}
        <button
          type="button"
          role="checkbox"
          aria-checked={selected}
          onClick={() => onToggleSelect?.(task.id)}
          aria-label={
            selected
              ? `Batalkan pilihan tugas ${task.title}`
              : `Pilih tugas ${task.title}`
          }
          title={selected ? 'Batalkan pilihan' : 'Pilih tugas'}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-150 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:scale-90 ${
            selected
              ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
              : 'border-slate-300 bg-white text-transparent hover:border-indigo-400 hover:bg-indigo-50/50'
          }`}
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
        </button>

        {/* Konten Utama Tugas */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <button
              type="button"
              onClick={() => onViewDetail?.(task)}
              className={`text-left text-sm font-bold leading-snug transition hover:text-indigo-600 focus:outline-none sm:text-base ${
                isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
              }`}
            >
              {task.title}
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold sm:text-xs ${priorityMeta.badgeClass}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${priorityMeta.dotClass}`}
                  aria-hidden="true"
                />
                {priorityMeta.code}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold sm:text-xs ${statusMeta.badgeClass}`}
              >
                {statusMeta.code}
              </span>
            </div>
          </div>

          {task.description && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {task.description}
            </p>
          )}

          {/* Footer Meta & Tombol Aksi */}
          <div className="mt-3.5 flex flex-col gap-2.5 border-t border-slate-100 pt-3 sm:mt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {formattedDueDate ? (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium ${
                    overdue
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {overdue ? (
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {formattedDueDate}
                    {overdue ? ' • Terlambat' : ''}
                  </span>
                </span>
              ) : (
                <span className="text-slate-400">Tanpa tenggat waktu</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggleStatus(task)}
                disabled={isUpdating}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-95 disabled:opacity-50 ${
                  isCompleted
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                {isCompleted ? 'Batalkan Selesai' : 'Tandai Selesai'}
              </button>

              {onViewDetail && (
                <button
                  type="button"
                  onClick={() => onViewDetail(task)}
                  aria-label={`Lihat detail ${task.title}`}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-all duration-150 hover:bg-slate-100 hover:text-slate-900 active:scale-95"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Detail</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit ${task.title}`}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 transition-all duration-150 hover:bg-indigo-50 active:scale-95"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => onDelete(task)}
                aria-label={`Hapus ${task.title}`}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition-all duration-150 hover:bg-rose-50 active:scale-95"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
