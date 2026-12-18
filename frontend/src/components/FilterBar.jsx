import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import CustomSelect from './CustomSelect';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Semua Status' },
  {
    value: 'PENDING',
    label: 'Belum Selesai (PENDING)',
    dotClass: 'bg-amber-500',
  },
  {
    value: 'COMPLETED',
    label: 'Selesai (COMPLETED)',
    dotClass: 'bg-emerald-500',
  },
];

const PRIORITY_OPTIONS = [
  { value: 'ALL', label: 'Semua Prioritas' },
  { value: 'HIGH', label: 'Tinggi (HIGH)', dotClass: 'bg-rose-500' },
  { value: 'MEDIUM', label: 'Sedang (MEDIUM)', dotClass: 'bg-amber-500' },
  { value: 'LOW', label: 'Rendah (LOW)', dotClass: 'bg-sky-500' },
];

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
      className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft sm:p-5"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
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
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Filter Status (FR-11) & Filter Prioritas (FR-12) */}
        <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
          <div className="hidden items-center gap-1.5 text-xs font-semibold text-slate-500 sm:flex">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filter:</span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
            <CustomSelect
              id="filter-status"
              ariaLabel="Filter berdasarkan status"
              value={status}
              options={STATUS_OPTIONS}
              onChange={onStatusChange}
              className="w-full sm:w-52"
            />

            <CustomSelect
              id="filter-priority"
              ariaLabel="Filter berdasarkan prioritas"
              value={priority}
              options={PRIORITY_OPTIONS}
              onChange={onPriorityChange}
              className="w-full sm:w-48"
            />
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-150 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 active:scale-[0.97] sm:w-auto"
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
