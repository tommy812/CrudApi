const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth.middleware');
const { suggestSchedule } = require('../controllers/aiSchedule.controller');

// Only managers and superadmins can request AI schedule suggestions
router.post('/', protect, restrictTo('manager', 'superadmin'), suggestSchedule);

module.exports = router;
