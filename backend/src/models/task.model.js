import { DataTypes } from 'sequelize';
import { VALID_PRIORITIES, VALID_STATUSES } from '../utils/taskValidator.js';

const formatDateOnly = (value) => {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
};

export const defineTaskModel = (sequelize) => {
  return sequelize.define(
    'Task',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      title: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
          notEmpty: {
            msg: 'Judul tugas wajib diisi',
          },
          len: {
            args: [1, 150],
            msg: 'Judul tugas maksimal 150 karakter',
          },
          notBlank(value) {
            if (typeof value !== 'string' || value.trim().length === 0) {
              throw new Error('Judul tugas tidak boleh hanya berupa spasi');
            }
          },
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null,
      },
      priority: {
        type: DataTypes.STRING(10),
        allowNull: false,
        validate: {
          isIn: {
            args: [VALID_PRIORITIES],
            msg: 'Prioritas harus bernilai LOW, MEDIUM, atau HIGH',
          },
        },
      },
      due_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        defaultValue: null,
        get() {
          const rawValue = this.getDataValue('due_date');
          return formatDateOnly(rawValue);
        },
      },
      status: {
        type: DataTypes.STRING(10),
        allowNull: false,
        defaultValue: 'PENDING',
        validate: {
          isIn: {
            args: [VALID_STATUSES],
            msg: 'Status harus bernilai PENDING atau COMPLETED',
          },
        },
      },
    },
    {
      tableName: 'tasks',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );
};
