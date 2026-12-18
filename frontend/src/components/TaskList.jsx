import {
  Check,
  CheckCircle2,
  ClipboardList,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import TaskCard from './TaskCard';

export default function TaskList({
  tasks = [],
  loading = false,
  hasActiveFilter = false,
  updatingTaskId = null,
  selectedIds = [],
  isBulkUpdating = false,
  onToggleSelect,
  onToggleSelectAll,
  onClearSelection,
  onBulkComplete,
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
      <div className="animate-card-in flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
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
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-150 hover:bg-slate-100 active:scale-[0.97]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Tampilkan Semua Tugas</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all duration-150 hover:bg-indigo-700 active:scale-[0.97]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Buat Tugas Pertama</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const allSelected =
    tasks.length > 0 && tasks.every((t) => selectedIds.includes(t.id));

  return (
    <section aria-label="Daftar Tugas" className="space-y-3">
      {/* Bar Pilih Semua & Aksi Massal */}
      {onToggleSelectAll && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-soft sm:px-4">
          <button
            type="button"
            onClick={onToggleSelectAll}
            className="inline-flex items-center gap-2.5 rounded-xl px-1.5 py-1 text-xs font-semibold text-slate-700 transition-all duration-150 hover:text-indigo-600 active:scale-[0.98] sm:text-sm"
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all duration-150 ${
                allSelected
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-transparent'
              }`}
            >
              <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
            </span>
            <span>
              {allSelected
                ? `Semua Dipilih (${tasks.length})`
                : `Pilih Semua (${tasks.length})`}
            </span>
          </button>

          {selectedIds.length > 0 && (
            <div className="animate-card-in flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                {selectedIds.length} dipilih
              </span>

              {onBulkComplete && (
                <button
                  type="button"
                  onClick={onBulkComplete}
                  disabled={isBulkUpdating}
                  aria-label="Tandai semua tugas terpilih selesai"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all duration-150 hover:bg-emerald-700 active:scale-95 disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isBulkUpdating ? 'Memproses...' : 'Tandai Selesai'}
                  </span>
                </button>
              )}

              {onClearSelection && (
                <button
                  type="button"
                  onClick={onClearSelection}
                  disabled={isBulkUpdating}
                  aria-label="Batalkan semua pilihan"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-all duration-150 hover:bg-slate-100 active:scale-95"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Batal</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          selected={selectedIds.includes(task.id)}
          onToggleSelect={onToggleSelect}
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
