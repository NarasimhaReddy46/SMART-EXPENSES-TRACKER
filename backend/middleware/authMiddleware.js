const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : req.query.token;
  if (!token) throw new ApiError('Authentication token is required', 401);

  const decoded = jwt.verify(token, process.env.JWT_SECRET || 'development_secret_change_me');
  const user = await User.findById(decoded.id).select('-password');
  if (!user) throw new ApiError('User no longer exists', 401);
  if (!user.isActive) throw new ApiError('Account is disabled', 403);

  req.user = user;
  next();
});

module.exports = { protect };
