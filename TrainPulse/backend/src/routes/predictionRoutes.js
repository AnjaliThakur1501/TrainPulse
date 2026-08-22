const express = require('express');
const predictionController = require('../controllers/predictionController');

const router = express.Router();

router.post('/', predictionController.getPrediction);

module.exports = router;
