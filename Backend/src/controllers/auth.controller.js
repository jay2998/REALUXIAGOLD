const authService = require('../services/auth.service');
const catchAsync = require('../../utils/catchAsync');

const register = catchAsync(async (req, res) => {
  const { name, email, password, role, phone, city } = req.body;
  const result = await authService.register({ name, email, password, role, phone, city });
  res.status(201).json(result);
});

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login({ email, password });
  res.status(200).json(result);
});

const me = catchAsync(async (req, res) => {
  const result = await authService.getMe(req.user.id);
  res.json(result);
});

const updateProfile = catchAsync(async (req, res) => {
  const { name, phone, city } = req.body;
  const result = await authService.updateProfile({ userId: req.user.id, name, phone, city });
  res.status(200).json(result);
});

const deleteAccount = catchAsync(async (req, res) => {
  await authService.deleteAccount(req.user.id);
  res.json({ message: 'Account deleted successfully' });
});

const refresh = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    const err = new Error('Refresh token is required');
    err.statusCode = 400;
    throw err;
  }
  const result = await authService.refreshToken(refreshToken);
  res.json(result);
});

const listAgents = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, city, q } = req.query;
  const num = (v, d) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : d;
  };
  const result = await authService.listAgents({
    page: num(page, 1),
    limit: Math.min(num(limit, 20), 100),
    city,
    q,
  });
  res.json(result);
});

module.exports = {
  register,
  login,
  me,
  updateProfile,
  deleteAccount,
  refresh,
  listAgents,
};
