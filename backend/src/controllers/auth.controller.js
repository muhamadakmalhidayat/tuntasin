import * as authService from '../services/auth.service.js';

export const register = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.validatedBody);
    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.validatedBody);
    return res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    return res.status(200).json({
      success: true,
      message: 'Profil pengguna berhasil diambil',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};
