import { sequelize } from '../config/database.js';
import { defineTaskModel } from './task.model.js';

export const Task = defineTaskModel(sequelize);

export { sequelize };
