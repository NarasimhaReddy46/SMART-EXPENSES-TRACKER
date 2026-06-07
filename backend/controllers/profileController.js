const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.name = req.body.name || user.name;
  user.profile = {
    ...(user.profile?.toObject?.() || user.profile || {}),
    phone: req.body.phone ?? user.profile?.phone,
    occupation: req.body.occupation ?? user.profile?.occupation,
    monthlyIncomeTarget: req.body.monthlyIncomeTarget ?? user.profile?.monthlyIncomeTarget,
    avatar: req.body.avatar ?? user.profile?.avatar
  };
  await user.save();
  res.json({ success: true, user: await User.findById(user._id).select('-password') });
});

const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(req.body.currentPassword))) throw new ApiError('Current password is incorrect', 400);
  user.password = req.body.newPassword;
  await user.save();
  res.json({ success: true, message: 'Password changed successfully' });
});

module.exports = { updateProfile, changePassword };
