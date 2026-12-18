import { sequelize } from '../config/database.js';
import { defineTaskModel } from './task.model.js';
import { defineUserModel } from './user.model.js';

export const User = defineUserModel(sequelize);
export const Task = defineTaskModel(sequelize);

User.hasMany(Task, {
  foreignKey: 'user_id',
  as: 'tasks',
  onDelete: 'CASCADE',
});

Task.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

export { sequelize };
