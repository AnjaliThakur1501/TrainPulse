const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// Admin routes require authentication and specific 'admin' role
router.use(protect);
router.use(restrictTo('admin'));

router.get('/metrics', adminController.getMetrics);

// Train CRUD
router.post('/trains', adminController.createTrain);
router.patch('/trains/:id', adminController.updateTrain);
router.delete('/trains/:id', adminController.deleteTrain);

// Station CRUD
router.post('/stations', adminController.createStation);
router.patch('/stations/:id', adminController.updateStation);
router.delete('/stations/:id', adminController.deleteStation);

module.exports = router;
