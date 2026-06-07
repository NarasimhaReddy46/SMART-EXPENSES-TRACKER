const jwt = require('jsonwebtoken');

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET || 'development_secret_change_me', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });

module.exports = signToken;
