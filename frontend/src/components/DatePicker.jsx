import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { formatDueDate, isValidDateString } from '../utils/taskUtils';

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const toDateString = (year, monthIndex, day) => {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
};

const parseInitialView = (value) => {
  if (value && isValidDateString(value)) {
    const [y, m] = value.split('-').map(Number);
    return { year: y, month: m - 1 };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
};

export default function DatePicker({
  id,
  value = '',
  onChange,
  ariaInvalid = false,
  placeholder = 'Pilih tanggal deadline',
  placement = 'bottom',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState(() => parseInitialView(value));
  const containerRef = useRef(null);

  const todayStr = useMemo(() => {
    const now = new Date();
    return toDateString(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  useEffect(() => {
    if (isOpen) {
      setView(parseInitialView(value));
    }
  }, [isOpen, value]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(view.year, view.month, 1).getDay();
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
    const daysInPrevMonth = new Date(view.year, view.month, 0).getDate();

    const cells = [];

    for (let i = firstDayOfMonth - 1; i >= 0; i -= 1) {
      const prevDay = daysInPrevMonth - i;
      const prevMonth = view.month === 0 ? 11 : view.month - 1;
      const prevYear = view.month === 0 ? view.year - 1 : view.year;
      cells.push({
        day: prevDay,
        dateStr: toDateString(prevYear, prevMonth, prevDay),
        isCurrentMonth: false,
      });
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({
        day: d,
        dateStr: toDateString(view.year, view.month, d),
        isCurrentMonth: true,
      });
    }

    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d += 1) {
      const nextMonth = view.month === 11 ? 0 : view.month + 1;
      const nextYear = view.month === 11 ? view.year + 1 : view.year;
      cells.push({
        day: d,
        dateStr: toDateString(nextYear, nextMonth, d),
        isCurrentMonth: false,
      });
    }

    return cells;
  }, [view]);

  const handlePrevMonth = () => {
    setView((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 }
    );
  };

  const handleNextMonth = () => {
    setView((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 }
    );
  };

  const handleSelectDate = (dateStr) => {
    onChange(dateStr);
    setIsOpen(false);
  };

  const formattedLabel = value ? formatDueDate(value) : '';

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-invalid={ariaInvalid}
          onClick={() => setIsOpen((prev) => !prev)}
          className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white py-2.5 pl-3.5 pr-9 text-left text-sm transition-all duration-150 focus:outline-none focus:ring-2 active:scale-[0.99] ${
            isOpen
              ? 'border-indigo-500 ring-2 ring-indigo-500/20'
              : ariaInvalid
                ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
          }`}
        >
          <span
            className={`truncate ${
              formattedLabel ? 'font-medium text-slate-800' : 'text-slate-400'
            }`}
          >
            {formattedLabel || placeholder}
          </span>
          <Calendar
            className={`h-4 w-4 shrink-0 transition-colors ${
              isOpen ? 'text-indigo-600' : 'text-slate-400'
            }`}
            aria-hidden="true"
          />
        </button>

        {value && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            aria-label="Hapus tanggal deadline"
            className="absolute right-8 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Pilih tanggal kalender"
          className={`animate-modal-in absolute left-0 right-0 z-50 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xl sm:left-auto sm:right-0 sm:w-72 ${
            placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
          }`}
        >
          {/* Header Bulan & Tahun */}
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Bulan sebelumnya"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 text-slate-600 transition-all duration-150 hover:bg-slate-100 active:scale-90"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="text-sm font-bold text-slate-900">
              {MONTHS[view.month]} {view.year}
            </span>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Bulan berikutnya"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 text-slate-600 transition-all duration-150 hover:bg-slate-100 active:scale-90"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Nama Hari */}
          <div className="mb-1.5 grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-1 text-[11px] font-bold uppercase tracking-wide text-slate-400"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Grid Tanggal */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((cell) => {
              const isSelected = cell.dateStr === value;
              const isToday = cell.dateStr === todayStr;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => handleSelectDate(cell.dateStr)}
                  aria-label={cell.dateStr}
                  aria-pressed={isSelected}
                  className={`flex h-8 w-full items-center justify-center rounded-xl text-xs font-semibold transition-all duration-150 active:scale-90 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                      : isToday
                        ? 'border border-indigo-300 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                        : cell.isCurrentMonth
                          ? 'text-slate-700 hover:bg-slate-100'
                          : 'text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Footer Aksi Cepat */}
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => handleSelectDate('')}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              Hapus
            </button>
            <button
              type="button"
              onClick={() => handleSelectDate(todayStr)}
              className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-all duration-150 hover:bg-indigo-100 active:scale-95"
            >
              Hari Ini
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
