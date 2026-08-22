const User = require('../models/User');
const Train = require('../models/Train');
const AppError = require('../utils/AppError');

const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

// --- FAVORITE TRAINS ---

exports.getFavorites = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate({
    path: 'favoriteTrains',
    populate: ['sourceStation', 'destinationStation']
  });

  res.status(200).json({
    success: true,
    results: user.favoriteTrains.length,
    data: user.favoriteTrains
  });
});

exports.addFavorite = catchAsync(async (req, res, next) => {
  const { trainId } = req.body;

  if (!trainId) {
    return next(new AppError('trainId is required', 400));
  }

  // 1. Verify train exists
  const train = await Train.findById(trainId);
  if (!train) {
    return next(new AppError('Train not found', 404));
  }

  // 2. Prevent duplicate favorites
  const user = await User.findById(req.user.id);
  if (user.favoriteTrains.includes(trainId)) {
    return res.status(400).json({
      success: false,
      message: 'Train is already in favorites'
    });
  }

  // 3. Add to favorites
  user.favoriteTrains.push(trainId);
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Train added to favorites successfully',
    data: user.favoriteTrains
  });
});

exports.deleteFavorite = catchAsync(async (req, res, next) => {
  const trainId = req.params.id;

  const user = await User.findById(req.user.id);
  if (!user.favoriteTrains.includes(trainId)) {
    return next(new AppError('Train not found in favorites', 404));
  }

  // Remove from favorites
  user.favoriteTrains = user.favoriteTrains.filter(id => id.toString() !== trainId);
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Train removed from favorites successfully',
    data: user.favoriteTrains
  });
});

// --- RECENT SEARCHES ---

exports.getRecentSearches = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  
  res.status(200).json({
    success: true,
    data: user.recentSearches
  });
});

exports.addRecentSearch = catchAsync(async (req, res, next) => {
  const { searchQuery } = req.body;

  if (!searchQuery || !searchQuery.trim()) {
    return next(new AppError('searchQuery is required', 400));
  }

  const user = await User.findById(req.user.id);
  
  // Clean duplicates and keep only last 10
  user.recentSearches = user.recentSearches.filter(q => q !== searchQuery.trim());
  user.recentSearches.unshift(searchQuery.trim());
  user.recentSearches = user.recentSearches.slice(0, 10);

  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    data: user.recentSearches
  });
});

// --- ACTIVE JOURNEYS ---

exports.getActiveJourneys = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate({
    path: 'activeJourneys',
    populate: ['sourceStation', 'destinationStation']
  });

  res.status(200).json({
    success: true,
    results: user.activeJourneys.length,
    data: user.activeJourneys
  });
});

exports.addActiveJourney = catchAsync(async (req, res, next) => {
  const { trainId } = req.body;

  if (!trainId) {
    return next(new AppError('trainId is required', 400));
  }

  const train = await Train.findById(trainId);
  if (!train) {
    return next(new AppError('Train not found', 404));
  }

  const user = await User.findById(req.user.id);
  if (user.activeJourneys.includes(trainId)) {
    return res.status(200).json({
      success: true,
      message: 'Train is already in active journeys',
      data: user.activeJourneys
    });
  }

  user.activeJourneys.push(trainId);
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Train added to active journeys successfully',
    data: user.activeJourneys
  });
});

// --- PREFERRED LANGUAGE ---

exports.updatePreferredLanguage = catchAsync(async (req, res, next) => {
  const { language } = req.body;

  if (!language) {
    return next(new AppError('language is required', 400));
  }

  const allowedLanguages = ['English', 'Hindi', 'Punjabi'];
  if (!allowedLanguages.includes(language)) {
    return next(new AppError('Language must be English, Hindi, or Punjabi', 400));
  }

  const user = await User.findById(req.user.id);
  user.preferredLanguage = language;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Language preference updated successfully',
    data: {
      preferredLanguage: user.preferredLanguage
    }
  });
});
