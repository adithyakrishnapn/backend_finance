const asyncHandler = require('../utils/asyncHandler');
const userService = require('../services/user.service');

const listUsers = asyncHandler(async (req, res) => {
  const data = await userService.listUsers(req.query);
  res.status(200).json({ success: true, data });
});

const getUser = asyncHandler(async (req, res) => {
  const data = await userService.getUserById(req.params.id);
  res.status(200).json({ success: true, data });
});

const createUser = asyncHandler(async (req, res) => {
  const data = await userService.createUser(req.body);
  res.status(201).json({ success: true, data });
});

const updateUser = asyncHandler(async (req, res) => {
  const data = await userService.updateUser(req.params.id, req.body, req.user._id.toString());
  res.status(200).json({ success: true, data });
});

const deleteUser = asyncHandler(async (req, res) => {
  const data = await userService.deleteUser(req.params.id, req.user._id.toString());
  res.status(200).json({ success: true, data });
});

module.exports = {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
};
