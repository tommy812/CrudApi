const express = require('express');
const router  = express.Router();
const { protect, restrictTo } = require('../middleware/auth.middleware');
const { getForecast, upsertForecast } = require('../controllers/forecast.controller');

router.use(protect);

router.get('/',  getForecast);
router.post('/', restrictTo('manager', 'superadmin'), upsertForecast);

module.exports = router;
