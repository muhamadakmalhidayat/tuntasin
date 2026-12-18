import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';

const SALT_ROUNDS = 10;

const serializeUser = (userInstance) => {
  const raw = userInstance.toJSON();
  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    created_at: raw.created_at,
  };
};

const signAuthToken = (user) => {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

export const verifyAuthToken = (token) => {
  return jwt.verify(token, env.jwtSecret);
};

export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new AppError(409, 'Email sudah terdaftar. Silakan gunakan email lain atau masuk.');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    name,
    email,
    password_hash: passwordHash,
  });

  const safeUser = serializeUser(user);
  const token = signAuthToken(safeUser);

  return {
    token,
    user: safeUser,
  };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new AppError(401, 'Email atau password salah');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    throw new AppError(401, 'Email atau password salah');
  }

  const safeUser = serializeUser(user);
  const token = signAuthToken(safeUser);

  return {
    token,
    user: safeUser,
  };
};

export const getCurrentUser = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new AppError(401, 'Akun pengguna tidak ditemukan. Silakan login kembali.');
  }

  return serializeUser(user);
};
