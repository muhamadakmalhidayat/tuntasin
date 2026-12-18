import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Header from '../components/Header';
import Dashboard from '../components/Dashboard';
import FilterBar from '../components/FilterBar';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';
import TaskDetailModal from '../components/TaskDetailModal';
import DeleteDialog from '../components/DeleteDialog';
import Toast from '../components/Toast';
import { taskApi } from '../services/taskApi';
import { toggleTaskStatus } from '../utils/taskUtils';

const EMPTY_STATS = {
  total: 0,
  pending: 0,
  completed: 0,
  highPriority: 0,
};

const matchesActiveFilters = (task, { search, status, priority }) => {
  const keyword = search.trim().toLowerCase();
  const matchSearch =
    !keyword || String(task.title || '').toLowerCase().includes(keyword);
  const matchStatus = status === 'ALL' || task.status === status;
  const matchPriority = priority === 'ALL' || task.priority === priority;
  return matchSearch && matchStatus && matchPriority;
};

export default function HomePage({
  user = null,
  onLogout = null,
  onShowToast = null,
}) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Pencarian & Filter (FR-10, FR-11, FR-12)
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  // Multi-select tugas
  const [selectedIds, setSelectedIds] = useState([]);
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);

  // State Modal & Aksi
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [detailTask, setDetailTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [localToast, setLocalToast] = useState(null);

  const showToast = useCallback(
    (message, type = 'success') => {
      if (onShowToast) {
        onShowToast(message, type);
      } else {
        setLocalToast({ message, type });
      }
    },
    [onShowToast]
  );

  useEffect(() => {
    if (!localToast) return undefined;
    const timer = setTimeout(() => setLocalToast(null), 3500);
    return () => clearTimeout(timer);
  }, [localToast]);

  // Debounce pencarian agar tidak membebani REST API saat mengetik
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchStats = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoadingStats(true);
    try {
      const response = await taskApi.getStats();
      setStats(response.data || EMPTY_STATS);
    } catch {
      // Error koneksi utama ditangani oleh fetchTasks
    } finally {
      if (!silent) setLoadingStats(false);
    }
  }, []);

  const fetchTasks = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoadingTasks(true);
      setErrorMessage('');
      try {
        const response = await taskApi.getTasks({
          search: debouncedSearch,
          status: statusFilter,
          priority: priorityFilter,
        });
        setTasks(response.data || []);
      } catch (error) {
        setErrorMessage(
          error.message ||
            'Gagal memuat data tugas. Pastikan server backend dan PostgreSQL aktif.'
        );
      } finally {
        if (!silent) setLoadingTasks(false);
      }
    },
    [debouncedSearch, statusFilter, priorityFilter]
  );

  const refreshAll = useCallback(
    async ({ silent = true } = {}) => {
      await Promise.all([fetchTasks({ silent }), fetchStats({ silent })]);
    },
    [fetchTasks, fetchStats]
  );

  useEffect(() => {
    fetchTasks({ silent: false });
  }, [fetchTasks]);

  useEffect(() => {
    fetchStats({ silent: false });
  }, [fetchStats]);

  // Bersihkan pilihan yang tidak lagi ada di daftar tugas saat ini
  useEffect(() => {
    setSelectedIds((prev) =>
      prev.filter((id) => tasks.some((task) => task.id === id))
    );
  }, [tasks]);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (task) => {
    setDetailTask(null);
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  const handleSubmitForm = async (payload) => {
    setIsSubmitting(true);
    try {
      const activeFilters = {
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
      };

      if (editingTask?.id) {
        const res = await taskApi.updateTask(editingTask.id, payload);
        const updatedTask = res.data;
        setTasks((prev) => {
          if (!matchesActiveFilters(updatedTask, activeFilters)) {
            return prev.filter((t) => t.id !== updatedTask.id);
          }
          return prev.map((t) => (t.id === updatedTask.id ? updatedTask : t));
        });
        showToast('Tugas berhasil diperbarui');
      } else {
        const res = await taskApi.createTask(payload);
        const createdTask = res.data;
        if (matchesActiveFilters(createdTask, activeFilters)) {
          setTasks((prev) => [createdTask, ...prev]);
        }
        showToast('Tugas baru berhasil ditambahkan');
      }

      handleCloseForm();
      await fetchStats({ silent: true });
    } catch (error) {
      showToast(error.message || 'Gagal menyimpan tugas', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (task) => {
    const nextStatus = toggleTaskStatus(task.status);
    setUpdatingTaskId(task.id);
    try {
      const response = await taskApi.updateTaskStatus(task.id, nextStatus);
      const updatedTask = response.data;
      const activeFilters = {
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
      };

      if (detailTask?.id === task.id) {
        setDetailTask(updatedTask);
      }

      setTasks((prev) => {
        if (!matchesActiveFilters(updatedTask, activeFilters)) {
          return prev.filter((t) => t.id !== updatedTask.id);
        }
        return prev.map((t) => (t.id === updatedTask.id ? updatedTask : t));
      });

      showToast(
        nextStatus === 'COMPLETED'
          ? 'Tugas ditandai selesai'
          : 'Tugas dikembalikan ke belum selesai'
      );
      await fetchStats({ silent: true });
    } catch (error) {
      showToast(error.message || 'Gagal memperbarui status tugas', 'error');
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleToggleSelect = (taskId) => {
    setSelectedIds((prev) =>
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId]
    );
  };

  const handleToggleSelectAll = () => {
    const allSelected =
      tasks.length > 0 && tasks.every((t) => selectedIds.includes(t.id));
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(tasks.map((t) => t.id));
    }
  };

  const handleBulkComplete = async () => {
    if (selectedIds.length === 0) return;
    setIsBulkUpdating(true);
    try {
      const res = await taskApi.bulkUpdateTaskStatus(selectedIds, 'COMPLETED');
      const updatedMap = new Map(
        (res.data?.tasks || []).map((t) => [t.id, t])
      );
      const activeFilters = {
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
      };

      setTasks((prev) =>
        prev
          .map((t) => updatedMap.get(t.id) || t)
          .filter((t) => matchesActiveFilters(t, activeFilters))
      );
      const count = selectedIds.length;
      setSelectedIds([]);
      showToast(`${count} tugas terpilih ditandai selesai`);
      await fetchStats({ silent: true });
    } catch (error) {
      showToast(
        error.message || 'Gagal memperbarui tugas yang dipilih',
        'error'
      );
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const handleRequestDelete = (task) => {
    setDetailTask(null);
    setDeletingTask(task);
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    const deletedId = deletingTask.id;
    setIsDeleting(true);
    try {
      await taskApi.deleteTask(deletedId);
      setDeletingTask(null);
      setTasks((prev) => prev.filter((t) => t.id !== deletedId));
      setSelectedIds((prev) => prev.filter((id) => id !== deletedId));
      showToast('Tugas berhasil dihapus');
      await fetchStats({ silent: true });
    } catch (error) {
      showToast(error.message || 'Gagal menghapus tugas', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
  };

  const hasActiveFilter =
    search.trim() !== '' || statusFilter !== 'ALL' || priorityFilter !== 'ALL';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        onOpenCreate={handleOpenCreate}
        user={user}
        onLogout={onLogout}
      />

      <main className="mx-auto max-w-6xl space-y-5 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8">
        {/* Ringkasan Dashboard (FR-01) */}
        <Dashboard stats={stats} loading={loadingStats} />

        {/* Pencarian & Filter (FR-10, FR-11, FR-12) */}
        <FilterBar
          search={search}
          status={statusFilter}
          priority={priorityFilter}
          onSearchChange={setSearch}
          onStatusChange={setStatusFilter}
          onPriorityChange={setPriorityFilter}
          onReset={handleResetFilters}
          resultCount={tasks.length}
        />

        {/* Banner Error Koneksi */}
        {errorMessage && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => refreshAll({ silent: false })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-sm transition-all duration-150 hover:bg-rose-100 active:scale-95"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Coba Lagi</span>
            </button>
          </div>
        )}

        {/* Daftar Tugas (FR-03) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800 sm:text-base">
              Daftar Tugas ({tasks.length})
            </h2>
          </div>

          <TaskList
            tasks={tasks}
            loading={loadingTasks}
            hasActiveFilter={hasActiveFilter}
            updatingTaskId={updatingTaskId}
            selectedIds={selectedIds}
            isBulkUpdating={isBulkUpdating}
            onToggleSelect={handleToggleSelect}
            onToggleSelectAll={handleToggleSelectAll}
            onClearSelection={() => setSelectedIds([])}
            onBulkComplete={handleBulkComplete}
            onToggleStatus={handleToggleStatus}
            onEdit={handleOpenEdit}
            onDelete={handleRequestDelete}
            onViewDetail={(task) => setDetailTask(task)}
            onOpenCreate={handleOpenCreate}
            onResetFilters={handleResetFilters}
          />
        </div>
      </main>

      <footer className="mt-12 border-t border-slate-200/70 py-6 text-center text-xs text-slate-400">
        Tuntasin — Aplikasi Manajemen Tugas Harian
      </footer>

      {/* Modal Tambah / Edit Tugas (FR-02, FR-05) */}
      {isFormOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingTask ? 'Form Edit Tugas' : 'Form Tambah Tugas'}
          className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={handleCloseForm}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto sm:my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <TaskForm
              initialData={editingTask}
              onSubmit={handleSubmitForm}
              onCancel={handleCloseForm}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      )}

      {/* Modal Detail Tugas (FR-04) */}
      <TaskDetailModal
        task={detailTask}
        isOpen={Boolean(detailTask)}
        onClose={() => setDetailTask(null)}
        onEdit={handleOpenEdit}
        onDelete={handleRequestDelete}
        onToggleStatus={handleToggleStatus}
      />

      {/* Dialog Konfirmasi Hapus (FR-06) */}
      <DeleteDialog
        isOpen={Boolean(deletingTask)}
        taskTitle={deletingTask?.title}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
        isDeleting={isDeleting}
      />

      {!onShowToast && (
        <Toast toast={localToast} onClose={() => setLocalToast(null)} />
      )}
    </div>
  );
}
