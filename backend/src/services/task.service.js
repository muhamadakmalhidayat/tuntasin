import { Op, fn, col, where as sequelizeWhere } from 'sequelize';
import { Task } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';

const serializeTask = (taskInstance) => {
  const raw = taskInstance.toJSON();
  return {
    id: raw.id,
    user_id: raw.user_id,
    title: raw.title,
    description: raw.description ?? null,
    priority: raw.priority,
    due_date: raw.due_date ?? null,
    status: raw.status,
    created_at: raw.created_at,
    updated_at: raw.updated_at,
  };
};

export const getAllTasks = async (userId, { search, status, priority } = {}) => {
  const conditions = [{ user_id: userId }];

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

  const tasks = await Task.findAll({
    where: { [Op.and]: conditions },
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });

  return tasks.map(serializeTask);
};

export const getTaskById = async (userId, id) => {
  const task = await Task.findOne({ where: { id, user_id: userId } });
  if (!task) {
    throw new AppError(404, 'Tugas tidak ditemukan');
  }
  return serializeTask(task);
};

export const createTask = async (userId, payload) => {
  const task = await Task.create({
    user_id: userId,
    title: payload.title,
    description: payload.description,
    priority: payload.priority,
    due_date: payload.due_date,
    status: payload.status || 'PENDING',
  });

  return serializeTask(task);
};

export const updateTask = async (userId, id, payload) => {
  const task = await Task.findOne({ where: { id, user_id: userId } });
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

export const updateTaskStatus = async (userId, id, status) => {
  const task = await Task.findOne({ where: { id, user_id: userId } });
  if (!task) {
    throw new AppError(404, 'Tugas tidak ditemukan');
  }

  await task.update({ status });
  return serializeTask(task);
};

export const bulkUpdateTaskStatus = async (userId, ids, status) => {
  const [updatedCount] = await Task.update(
    { status },
    {
      where: {
        user_id: userId,
        id: { [Op.in]: ids },
      },
    }
  );

  const updatedTasks = await Task.findAll({
    where: {
      user_id: userId,
      id: { [Op.in]: ids },
    },
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });

  return {
    updatedCount,
    tasks: updatedTasks.map(serializeTask),
  };
};

export const deleteTask = async (userId, id) => {
  const task = await Task.findOne({ where: { id, user_id: userId } });
  if (!task) {
    throw new AppError(404, 'Tugas tidak ditemukan');
  }

  await task.destroy();
  return { id: task.id };
};

export const getTaskStats = async (userId) => {
  const [total, pending, completed, highPriority] = await Promise.all([
    Task.count({ where: { user_id: userId } }),
    Task.count({ where: { user_id: userId, status: 'PENDING' } }),
    Task.count({ where: { user_id: userId, status: 'COMPLETED' } }),
    Task.count({ where: { user_id: userId, priority: 'HIGH' } }),
  ]);

  return {
    total,
    pending,
    completed,
    highPriority,
  };
};
