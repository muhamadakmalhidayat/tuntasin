import { ClipboardList, Plus, RotateCcw } from 'lucide-react';
import TaskCard from './TaskCard';

export default function TaskList({
  tasks = [],
  loading = false,
  hasActiveFilter = false,
  updatingTaskId = null,
  onToggleStatus,
  onEdit,
  onDelete,
  onViewDetail,
  onOpenCreate,
  onResetFilters,
}) {
  if (loading) {
    return (
      <div className="space-y-3" aria-label="Memuat daftar tugas">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
          >
            <div className="flex items-start gap-3">
              <div className="h-6 w-6 rounded-full bg-slate-200" />
              <div className="flex-1 space-y-2.5">
                <div className="h-4 w-2/5 rounded bg-slate-200" />
                <div className="h-3 w-3/4 rounded bg-slate-100" />
                <div className="h-3 w-1/4 rounded bg-slate-100" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <ClipboardList className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-bold text-slate-900">
          {hasActiveFilter
            ? 'Tidak ada tugas yang cocok'
            : 'Belum ada tugas harian'}
        </h3>
        <p className="mt-1.5 max-w-sm text-sm text-slate-500">
          {hasActiveFilter
            ? 'Coba ubah kata kunci pencarian atau atur ulang filter status dan prioritas.'
            : 'Mulai catat tugas kuliah, pekerjaan, atau aktivitas harian Anda agar lebih terstruktur.'}
        </p>

        <div className="mt-5">
          {hasActiveFilter ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Tampilkan Semua Tugas</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Buat Tugas Pertama</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <section aria-label="Daftar Tugas" className="space-y-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onDelete={onDelete}
          onViewDetail={onViewDetail}
          isUpdating={updatingTaskId === task.id}
        />
      ))}
    </section>
  );
}
