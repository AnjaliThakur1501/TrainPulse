const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect all routes
router.use(protect);

router.route('/favorites')
  .get(userController.getFavorites)
  .post(userController.addFavorite);

router.delete('/favorites/:id', userController.deleteFavorite);

router.route('/searches')
  .get(userController.getRecentSearches)
  .post(userController.addRecentSearch);

router.route('/active-journeys')
  .get(userController.getActiveJourneys)
  .post(userController.addActiveJourney);

router.patch('/language', userController.updatePreferredLanguage);

module.exports = router;
