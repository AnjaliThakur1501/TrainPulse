const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

const signToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'super_secret_key_for_train_eta_forecasting_system',
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id);

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    success: true,
    token,
    data: {
      user
    }
  });
};

exports.register = catchAsync(async (req, res, next) => {
  const { name, email, password, preferredLanguage, role } = req.body;

  // Validate inputs
  if (!name || !email || !password) {
    return next(new AppError('Please provide name, email and password', 400));
  }

  // Check if duplicate user
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError('Email address is already in use', 400));
  }

  // Create user
  const newUser = await User.create({
    name,
    email,
    password,
    preferredLanguage: preferredLanguage || 'English',
    role: role || 'user'
  });

  sendTokenResponse(newUser, 201, res);
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // 1. Check if email and password exist
  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  // 2. Check if user exists & password is correct
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password, user.password))) {
    return next(new AppError('Incorrect email or password', 401));
  }

  // 3. If everything ok, send token to client
  sendTokenResponse(user, 200, res);
});

exports.logout = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};

exports.getProfile = catchAsync(async (req, res, next) => {
  // req.user was set by protect middleware
  const user = await User.findById(req.user.id)
    .populate('favoriteTrains')
    .populate('activeJourneys');

  res.status(200).json({
    success: true,
    data: {
      user
    }
  });
});
