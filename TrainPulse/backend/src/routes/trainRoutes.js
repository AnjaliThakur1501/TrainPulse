const express = require('express');
const trainController = require('../controllers/trainController');
const alternativeController = require('../controllers/alternativeController');
const speedController = require('../controllers/speedController');
const historicalController = require('../controllers/historicalController');

const router = express.Router();

router.get('/', trainController.getTrains);
router.get('/:id', trainController.getTrainById);
router.get('/:id/route', trainController.getTrainRoute);
router.get('/:id/status', trainController.getTrainStatus);
router.get('/:id/eta', trainController.getTrainETA);
router.get('/:id/alternatives', alternativeController.getAlternatives);
router.get('/:id/speed-analysis', speedController.getSpeedAnalysis);
router.get('/:id/historical-performance', historicalController.getHistoricalPerformance);

module.exports = router;
