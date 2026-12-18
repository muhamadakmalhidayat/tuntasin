import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';

export default function FilterBar({
  search,
  status,
  priority,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onReset,
  resultCount,
}) {
  const hasActiveFilter =
    search.trim() !== '' || status !== 'ALL' || priority !== 'ALL';

  return (
    <section
      aria-label="Pencarian dan Filter Tugas"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft sm:p-5"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        {/* Pencarian berdasarkan judul (FR-10) */}
        <div className="relative flex-1">
          <label htmlFor="task-search" className="sr-only">
            Cari tugas berdasarkan judul
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="task-search"
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari tugas berdasarkan judul..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Bersihkan pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Filter Status (FR-11) & Filter Prioritas (FR-12) */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Filter:</span>
          </div>

          <select
            id="filter-status"
            aria-label="Filter berdasarkan status"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="ALL">Semua Status</option>
            <option value="PENDING">Belum Selesai (PENDING)</option>
            <option value="COMPLETED">Selesai (COMPLETED)</option>
          </select>

          <select
            id="filter-priority"
            aria-label="Filter berdasarkan prioritas"
            value={priority}
            onChange={(e) => onPriorityChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="ALL">Semua Prioritas</option>
            <option value="HIGH">Tinggi (HIGH)</option>
            <option value="MEDIUM">Sedang (MEDIUM)</option>
            <option value="LOW">Rendah (LOW)</option>
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-150 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 active:scale-[0.96]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {hasActiveFilter && (
        <p className="mt-3 text-xs text-slate-500">
          Menampilkan <strong className="text-slate-800">{resultCount}</strong>{' '}
          tugas sesuai kriteria pencarian &amp; filter aktif.
        </p>
      )}
    </section>
  );
}
