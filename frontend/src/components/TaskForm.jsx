import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  MAX_TITLE_LENGTH,
  validateTaskInput,
} from '../utils/taskUtils';
import CustomSelect from './CustomSelect';
import DatePicker from './DatePicker';

const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Rendah (LOW)', dotClass: 'bg-sky-500' },
  { value: 'MEDIUM', label: 'Sedang (MEDIUM)', dotClass: 'bg-amber-500' },
  { value: 'HIGH', label: 'Tinggi (HIGH)', dotClass: 'bg-rose-500' },
];

const STATUS_OPTIONS = [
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

const createInitialState = (initialData) => ({
  title: initialData?.title || '',
  description: initialData?.description || '',
  priority: initialData?.priority || 'MEDIUM',
  due_date: initialData?.due_date || '',
  status: initialData?.status || 'PENDING',
});

export default function TaskForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const isEditMode = Boolean(initialData?.id);
  const [formData, setFormData] = useState(() =>
    createInitialState(initialData)
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData(createInitialState(initialData));
    setErrors({});
  }, [initialData]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateTaskInput(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      priority: formData.priority,
      due_date: formData.due_date || null,
      status: formData.status,
    };

    await onSubmit(payload);
  };

  const titleLength = formData.title.trim().length;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="animate-modal-in space-y-4 rounded-t-3xl bg-white p-5 shadow-2xl sm:space-y-5 sm:rounded-2xl sm:p-6"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3.5 sm:pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {isEditMode ? 'Edit Tugas' : 'Tambah Tugas Baru'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {isEditMode
              ? 'Perbarui detail, prioritas, atau tenggat waktu tugas Anda.'
              : 'Catat tugas baru lengkap dengan prioritas dan tenggat waktu.'}
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup form"
            className="rounded-lg p-1.5 text-slate-400 transition-all duration-150 hover:bg-slate-100 hover:text-slate-600 active:scale-90"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Judul Tugas (Wajib) */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="task-title"
            className="text-sm font-semibold text-slate-700"
          >
            Judul Tugas <span className="text-rose-500">*</span>
          </label>
          <span
            className={`text-xs font-medium ${
              titleLength > MAX_TITLE_LENGTH
                ? 'text-rose-600'
                : 'text-slate-400'
            }`}
          >
            {titleLength}/{MAX_TITLE_LENGTH}
          </span>
        </div>
        <input
          id="task-title"
          name="title"
          type="text"
          value={formData.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="Contoh: Mengerjakan tugas pengujian perangkat lunak"
          aria-invalid={Boolean(errors.title)}
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
            errors.title
              ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/20'
          }`}
        />
        {errors.title && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
            {errors.title}
          </p>
        )}
      </div>

      {/* Deskripsi (Opsional) */}
      <div>
        <label
          htmlFor="task-description"
          className="mb-1.5 block text-sm font-semibold text-slate-700"
        >
          Deskripsi <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <textarea
          id="task-description"
          name="description"
          rows={3}
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Tambahkan catatan, langkah pengerjaan, atau detail penting lainnya..."
          className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      {/* Prioritas & Deadline */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="task-priority"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Prioritas <span className="text-rose-500">*</span>
          </label>
          <CustomSelect
            id="task-priority"
            ariaLabel="Prioritas"
            value={formData.priority}
            options={PRIORITY_OPTIONS}
            onChange={(val) => handleChange('priority', val)}
            ariaInvalid={Boolean(errors.priority)}
          />
          {errors.priority && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.priority}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-due-date"
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Deadline <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <DatePicker
            id="task-due-date"
            value={formData.due_date}
            onChange={(val) => handleChange('due_date', val)}
            ariaInvalid={Boolean(errors.due_date)}
            placement="top"
          />
          {errors.due_date && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.due_date}
            </p>
          )}
        </div>
      </div>

      {/* Status Tugas */}
      <div>
        <label
          htmlFor="task-status"
          className="mb-1.5 block text-sm font-semibold text-slate-700"
        >
          Status Tugas
        </label>
        <CustomSelect
          id="task-status"
          ariaLabel="Status Tugas"
          value={formData.status}
          options={STATUS_OPTIONS}
          onChange={(val) => handleChange('status', val)}
        />
      </div>

      {/* Tombol Aksi */}
      <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-150 hover:bg-slate-50 active:scale-[0.97] disabled:opacity-50"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all duration-150 hover:bg-indigo-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:scale-[0.97] disabled:opacity-60"
        >
          {isSubmitting
            ? 'Menyimpan...'
            : isEditMode
              ? 'Simpan Perubahan'
              : 'Simpan Tugas'}
        </button>
      </div>
    </form>
  );
}
