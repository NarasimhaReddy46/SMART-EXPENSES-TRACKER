const asyncHandler = require('../utils/asyncHandler');
const { dashboard } = require('../services/analyticsService');

const getDashboard = asyncHandler(async (req, res) => {
  const month = Number(req.query.month || new Date().getMonth() + 1);
  const year = Number(req.query.year || new Date().getFullYear());
  const data = await dashboard(req.user._id, month, year);
  res.json({ success: true, data });
});

module.exports = { getDashboard };
