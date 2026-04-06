const asyncHandler = require('../utils/asyncHandler');
const dashboardService = require('../services/dashboard.service');

const summary = asyncHandler(async (req, res) => {
  const data = await dashboardService.getSummary(req.query);
  res.status(200).json({ success: true, data });
});

module.exports = {
  summary,
};
