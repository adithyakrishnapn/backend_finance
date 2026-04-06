const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);
  res.status(201).json({ success: true, data });
});

const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  res.status(200).json({ success: true, data });
});

const me = asyncHandler(async (req, res) => {
  const data = await authService.me(req.user._id);
  res.status(200).json({ success: true, data });
});

module.exports = {
  register,
  login,
  me,
};
