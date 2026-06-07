const crypto = require('crypto');
const User = require('../models/User');
const PasswordResetToken = require('../models/PasswordResetToken');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const signToken = require('../utils/token');

const sendAuth = (res, user, statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    token: signToken(user._id),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      profile: user.profile
    }
  });
};

const register = asyncHandler(async (req, res) => {
  const exists = await User.findOne({ email: req.body.email });
  if (exists) throw new ApiError('Email is already registered', 409);
  const user = await User.create(req.body);
  sendAuth(res, user, 201);
});

const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.matchPassword(req.body.password))) throw new ApiError('Invalid email or password', 401);
  user.lastLoginAt = new Date();
  await user.save();
  sendAuth(res, user);
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.json({ success: true, message: 'If the email exists, a reset token has been generated.' });

  const token = crypto.randomBytes(32).toString('hex');
  await PasswordResetToken.create({
    user: user._id,
    tokenHash: PasswordResetToken.hashToken(token),
    expiresAt: new Date(Date.now() + Number(process.env.PASSWORD_RESET_EXPIRES_MINUTES || 15) * 60 * 1000)
  });

  res.json({
    success: true,
    message: 'Reset token generated. In production this token should be sent by email.',
    resetToken: process.env.NODE_ENV === 'production' ? undefined : token
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const tokenHash = PasswordResetToken.hashToken(req.body.token);
  const reset = await PasswordResetToken.findOne({ tokenHash, used: false, expiresAt: { $gt: new Date() } });
  if (!reset) throw new ApiError('Reset token is invalid or expired', 400);

  const user = await User.findById(reset.user).select('+password');
  user.password = req.body.password;
  reset.used = true;
  await Promise.all([user.save(), reset.save()]);
  sendAuth(res, user);
});

module.exports = { register, login, me, forgotPassword, resetPassword };
