const express = require('express');
const router = express.Router();
const whatIfController = require('../controllers/whatIfController');

router.post('/', whatIfController.getWhatIf);

module.exports = router;
