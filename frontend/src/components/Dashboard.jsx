import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ListTodo,
} from 'lucide-react';

export default function Dashboard({
  stats = { total: 0, pending: 0, completed: 0, highPriority: 0 },
  loading = false,
}) {
  const total = Number(stats.total) || 0;
  const pending = Number(stats.pending) || 0;
  const completed = Number(stats.completed) || 0;
  const highPriority = Number(stats.highPriority) || 0;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const cards = [
    {
      id: 'total',
      label: 'Total Tugas',
      value: total,
      description: 'Seluruh tugas tercatat',
      icon: ListTodo,
      iconBg: 'bg-indigo-50 text-indigo-600',
      valueClass: 'text-slate-900',
    },
    {
      id: 'pending',
      label: 'Belum Selesai',
      value: pending,
      description: 'Menunggu diselesaikan',
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-600',
      valueClass: 'text-amber-700',
    },
    {
      id: 'completed',
      label: 'Selesai',
      value: completed,
      description: 'Tugas telah tuntas',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      valueClass: 'text-emerald-700',
    },
    {
      id: 'high-priority',
      label: 'Prioritas Tinggi',
      value: highPriority,
      description: 'Perlu perhatian utama',
      icon: AlertCircle,
      iconBg: 'bg-rose-50 text-rose-600',
      valueClass: 'text-rose-700',
    },
  ];

  return (
    <section aria-label="Ringkasan Dashboard Tugas" className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              data-testid={`stat-card-${card.id}`}
              className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-md sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {card.label}
                  </p>
                  {loading ? (
                    <div className="mt-2 h-8 w-12 animate-pulse rounded-lg bg-slate-200" />
                  ) : (
                    <p
                      data-testid={`stat-value-${card.id}`}
                      className={`mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl ${card.valueClass}`}
                    >
                      {card.value}
                    </p>
                  )}
                </div>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-400">{card.description}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-soft">
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-slate-700">
            Progres Penyelesaian Tugas
          </span>
          <span
            data-testid="completion-rate"
            className="font-bold text-indigo-600"
          >
            {completionRate}% ({completed}/{total} selesai)
          </span>
        </div>
        <div
          className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Persentase penyelesaian tugas"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>
    </section>
  );
}
