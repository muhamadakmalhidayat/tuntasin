import * as taskService from '../services/task.service.js';

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await taskService.getAllTasks(req.taskFilters);
    return res.status(200).json({
      success: true,
      message: 'Daftar tugas berhasil diambil',
      data: tasks,
    });
  } catch (error) {
    return next(error);
  }
};

export const getTaskStats = async (_req, res, next) => {
  try {
    const stats = await taskService.getTaskStats();
    return res.status(200).json({
      success: true,
      message: 'Statistik tugas berhasil diambil',
      data: stats,
    });
  } catch (error) {
    return next(error);
  }
};

export const getTaskDetail = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.taskId);
    return res.status(200).json({
      success: true,
      message: 'Detail tugas berhasil diambil',
      data: task,
    });
  } catch (error) {
    return next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.validatedBody);
    return res.status(201).json({
      success: true,
      message: 'Tugas berhasil ditambahkan',
      data: task,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.taskId, req.validatedBody);
    return res.status(200).json({
      success: true,
      message: 'Tugas berhasil diperbarui',
      data: task,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateTaskStatus = async (req, res, next) => {
  try {
    const task = await taskService.updateTaskStatus(
      req.taskId,
      req.validatedBody.status
    );
    return res.status(200).json({
      success: true,
      message: 'Status tugas berhasil diperbarui',
      data: task,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const result = await taskService.deleteTask(req.taskId);
    return res.status(200).json({
      success: true,
      message: 'Tugas berhasil dihapus',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};
