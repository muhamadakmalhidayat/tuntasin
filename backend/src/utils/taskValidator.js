export const VALID_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
export const VALID_STATUSES = ['PENDING', 'COMPLETED'];
export const MAX_TITLE_LENGTH = 150;

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validasi format tanggal YYYY-MM-DD sekaligus memastikan tanggal valid di kalender.
 */
export const isValidDateString = (value) => {
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    !Number.isNaN(date.getTime()) &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

export const isValidPriority = (priority) =>
  typeof priority === 'string' && VALID_PRIORITIES.includes(priority);

export const isValidStatus = (status) =>
  typeof status === 'string' && VALID_STATUSES.includes(status);

export const validateTitle = (title) => {
  if (typeof title !== 'string' || title.trim().length === 0) {
    return 'Judul tugas wajib diisi dan tidak boleh kosong';
  }
  if (title.trim().length > MAX_TITLE_LENGTH) {
    return `Judul tugas maksimal ${MAX_TITLE_LENGTH} karakter`;
  }
  return null;
};

/**
 * Memvalidasi payload pembuatan atau pembaruan tugas secara penuh.
 */
export const validateTaskPayload = (payload = {}, { isUpdate = false } = {}) => {
  const errors = [];

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      isValid: false,
      errors: ['Format data tugas tidak valid'],
      sanitized: null,
    };
  }

  const titleError = validateTitle(payload.title);
  if (titleError) {
    errors.push(titleError);
  }

  if (
    payload.description !== undefined &&
    payload.description !== null &&
    typeof payload.description !== 'string'
  ) {
    errors.push('Deskripsi tugas harus berupa teks');
  }

  if (!isValidPriority(payload.priority)) {
    errors.push('Prioritas wajib dipilih dengan nilai LOW, MEDIUM, atau HIGH');
  }

  let normalizedDueDate = null;
  if (
    payload.due_date !== undefined &&
    payload.due_date !== null &&
    payload.due_date !== ''
  ) {
    if (!isValidDateString(payload.due_date)) {
      errors.push('Format deadline tidak valid, gunakan format YYYY-MM-DD');
    } else {
      normalizedDueDate = payload.due_date;
    }
  }

  let normalizedStatus = isUpdate ? payload.status : payload.status ?? 'PENDING';
  if (isUpdate && normalizedStatus === undefined) {
    // Saat PUT, jika status tidak dikirim, pertahankan status lama di service
    normalizedStatus = undefined;
  } else if (!isValidStatus(normalizedStatus)) {
    errors.push('Status harus bernilai PENDING atau COMPLETED');
  }

  if (errors.length > 0) {
    return { isValid: false, errors, sanitized: null };
  }

  const trimmedDescription =
    typeof payload.description === 'string' && payload.description.trim().length > 0
      ? payload.description.trim()
      : null;

  const sanitized = {
    title: payload.title.trim(),
    description: trimmedDescription,
    priority: payload.priority,
    due_date: normalizedDueDate,
  };

  if (normalizedStatus !== undefined) {
    sanitized.status = normalizedStatus;
  }

  return { isValid: true, errors: [], sanitized };
};

export const validateStatusPayload = (payload = {}) => {
  if (!payload || typeof payload !== 'object' || !isValidStatus(payload.status)) {
    return {
      isValid: false,
      errors: ['Status wajib diisi dengan nilai PENDING atau COMPLETED'],
      sanitized: null,
    };
  }

  return {
    isValid: true,
    errors: [],
    sanitized: { status: payload.status },
  };
};

export const validateBulkStatusPayload = (payload = {}) => {
  const errors = [];
  const rawIds = Array.isArray(payload?.ids) ? payload.ids : [];
  const uniqueIds = [...new Set(rawIds.map(parsePositiveIntegerId).filter(Boolean))];

  if (uniqueIds.length === 0) {
    errors.push('Pilih minimal satu tugas yang valid');
  }

  if (!isValidStatus(payload?.status)) {
    errors.push('Status harus bernilai PENDING atau COMPLETED');
  }

  if (errors.length > 0) {
    return { isValid: false, errors, sanitized: null };
  }

  return {
    isValid: true,
    errors: [],
    sanitized: { ids: uniqueIds, status: payload.status },
  };
};

export const parsePositiveIntegerId = (rawId) => {
  if (typeof rawId === 'number' && Number.isInteger(rawId) && rawId > 0) {
    return rawId;
  }
  if (typeof rawId === 'string' && /^\d+$/.test(rawId.trim())) {
    const parsed = Number(rawId.trim());
    if (Number.isSafeInteger(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return null;
};

export const validateFilterQuery = (query = {}) => {
  const errors = [];
  const filters = {};

  if (query.search !== undefined && query.search !== '') {
    filters.search = String(query.search).trim();
  }

  if (query.status !== undefined && query.status !== '' && query.status !== 'ALL') {
    if (!isValidStatus(query.status)) {
      errors.push('Filter status harus bernilai PENDING atau COMPLETED');
    } else {
      filters.status = query.status;
    }
  }

  if (
    query.priority !== undefined &&
    query.priority !== '' &&
    query.priority !== 'ALL'
  ) {
    if (!isValidPriority(query.priority)) {
      errors.push('Filter prioritas harus bernilai LOW, MEDIUM, atau HIGH');
    } else {
      filters.priority = query.priority;
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    filters,
  };
};

/**
 * Helper murni untuk memfilter daftar tugas (digunakan untuk utilitas & unit testing).
 */
export const filterTasks = (tasks = [], { search = '', status = '', priority = '' } = {}) => {
  const normalizedSearch = search.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesSearch =
      !normalizedSearch ||
      String(task.title || '')
        .toLowerCase()
        .includes(normalizedSearch);

    const matchesStatus = !status || status === 'ALL' || task.status === status;
    const matchesPriority =
      !priority || priority === 'ALL' || task.priority === priority;

    return matchesSearch && matchesStatus && matchesPriority;
  });
};

/**
 * Helper murni untuk menghitung statistik dashboard dari koleksi tugas.
 */
export const computeTaskStats = (tasks = []) => {
  return tasks.reduce(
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
};
