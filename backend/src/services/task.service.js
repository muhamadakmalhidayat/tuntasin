import { Op, fn, col, where as sequelizeWhere } from 'sequelize';
import { Task } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';

const serializeTask = (taskInstance) => {
  const raw = taskInstance.toJSON();
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description ?? null,
    priority: raw.priority,
    due_date: raw.due_date ?? null,
    status: raw.status,
    created_at: raw.created_at,
    updated_at: raw.updated_at,
  };
};

export const getAllTasks = async ({ search, status, priority } = {}) => {
  const conditions = [];

  if (status) {
    conditions.push({ status });
  }

  if (priority) {
    conditions.push({ priority });
  }

  if (search) {
    const escapedSearch = search.toLowerCase().replace(/[%_\\]/g, '\\$&');
    conditions.push(
      sequelizeWhere(fn('LOWER', col('title')), {
        [Op.like]: `%${escapedSearch}%`,
      })
    );
  }

  const whereClause = conditions.length > 0 ? { [Op.and]: conditions } : {};

  const tasks = await Task.findAll({
    where: whereClause,
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });

  return tasks.map(serializeTask);
};

export const getTaskById = async (id) => {
  const task = await Task.findByPk(id);
  if (!task) {
    throw new AppError(404, 'Tugas tidak ditemukan');
  }
  return serializeTask(task);
};

export const createTask = async (payload) => {
  const task = await Task.create({
    title: payload.title,
    description: payload.description,
    priority: payload.priority,
    due_date: payload.due_date,
    status: payload.status || 'PENDING',
  });

  return serializeTask(task);
};

export const updateTask = async (id, payload) => {
  const task = await Task.findByPk(id);
  if (!task) {
    throw new AppError(404, 'Tugas tidak ditemukan');
  }

  await task.update({
    title: payload.title,
    description: payload.description,
    priority: payload.priority,
    due_date: payload.due_date,
    status: payload.status ?? task.status,
  });

  return serializeTask(task);
};

export const updateTaskStatus = async (id, status) => {
  const task = await Task.findByPk(id);
  if (!task) {
    throw new AppError(404, 'Tugas tidak ditemukan');
  }

  await task.update({ status });
  return serializeTask(task);
};

export const deleteTask = async (id) => {
  const task = await Task.findByPk(id);
  if (!task) {
    throw new AppError(404, 'Tugas tidak ditemukan');
  }

  await task.destroy();
  return { id: task.id };
};

export const getTaskStats = async () => {
  const [total, pending, completed, highPriority] = await Promise.all([
    Task.count(),
    Task.count({ where: { status: 'PENDING' } }),
    Task.count({ where: { status: 'COMPLETED' } }),
    Task.count({ where: { priority: 'HIGH' } }),
  ]);

  return {
    total,
    pending,
    completed,
    highPriority,
  };
};
