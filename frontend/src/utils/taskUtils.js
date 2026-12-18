export const VALID_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
export const VALID_STATUSES = ['PENDING', 'COMPLETED'];
export const MAX_TITLE_LENGTH = 150;

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const PRIORITY_META = {
  HIGH: {
    label: 'Tinggi',
    code: 'HIGH',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
  },
  MEDIUM: {
    label: 'Sedang',
    code: 'MEDIUM',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  LOW: {
    label: 'Rendah',
    code: 'LOW',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-500',
  },
};

export const STATUS_META = {
  PENDING: {
    label: 'Belum Selesai',
    code: 'PENDING',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  COMPLETED: {
    label: 'Selesai',
    code: 'COMPLETED',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

export const isValidPriority = (priority) =>
  typeof priority === 'string' && VALID_PRIORITIES.includes(priority);

export const isValidStatus = (status) =>
  typeof status === 'string' && VALID_STATUSES.includes(status);

export const isValidDateString = (value) => {
  if (!value) return true;
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) return false;

  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

/**
 * Validasi input form tugas di sisi frontend (NFR-07 & UT-01 s.d. UT-05).
 */
export const validateTaskInput = (input = {}) => {
  const errors = {};
  const title = typeof input.title === 'string' ? input.title.trim() : '';

  if (!title) {
    errors.title = 'Judul tugas wajib diisi';
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `Judul tugas maksimal ${MAX_TITLE_LENGTH} karakter`;
  }

  if (!isValidPriority(input.priority)) {
    errors.priority = 'Prioritas harus dipilih (LOW, MEDIUM, atau HIGH)';
  }

  if (input.due_date && !isValidDateString(input.due_date)) {
    errors.due_date = 'Format tanggal deadline tidak valid';
  }

  if (input.status !== undefined && !isValidStatus(input.status)) {
    errors.status = 'Status harus bernilai PENDING atau COMPLETED';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Mengubah status tugas antara PENDING dan COMPLETED (UT-06).
 */
export const toggleTaskStatus = (currentStatus) =>
  currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';

/**
 * Memfilter tugas berdasarkan kata kunci judul, status, dan prioritas (UT-07 & UT-08).
 */
export const filterTasks = (
  tasks = [],
  { search = '', status = 'ALL', priority = 'ALL' } = {}
) => {
  const keyword = search.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesSearch =
      !keyword || String(task.title || '').toLowerCase().includes(keyword);
    const matchesStatus = !status || status === 'ALL' || task.status === status;
    const matchesPriority =
      !priority || priority === 'ALL' || task.priority === priority;

    return matchesSearch && matchesStatus && matchesPriority;
  });
};

/**
 * Menghitung ringkasan statistik dashboard dari daftar tugas (UT-09).
 */
export const calculateTaskStats = (tasks = []) => {
  const stats = tasks.reduce(
    (acc, task) => {
      acc.total += 1;
      if (task.status === 'COMPLETED') {
        acc.completed += 1;
      } else {
        acc.pending += 1;
      }
      if (task.priority === 'HIGH') {
        acc.highPriority += 1;
      }
      return acc;
    },
    { total: 0, pending: 0, completed: 0, highPriority: 0 }
  );

  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return { ...stats, completionRate };
};

/**
 * Format tanggal YYYY-MM-DD menjadi format Indonesia yang mudah dibaca.
 */
export const formatDueDate = (dateStr) => {
  if (!dateStr || !isValidDateString(dateStr)) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export const formatDateTime = (isoString) => {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

/**
 * Menentukan apakah tugas yang belum selesai sudah melewati tenggat waktu.
 */
export const isTaskOverdue = (task, referenceDate = new Date()) => {
  if (!task || task.status === 'COMPLETED' || !task.due_date) return false;
  if (!isValidDateString(task.due_date)) return false;

  const [year, month, day] = task.due_date.split('-').map(Number);
  const due = new Date(year, month - 1, day);
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  return due < today;
};
