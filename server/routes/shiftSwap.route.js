const express = require('express');
const router  = express.Router();
const { protect, restrictTo } = require('../middleware/auth.middleware');
const { getSwaps, requestSwap, respondSwap, reviewSwap } = require('../controllers/shiftSwap.controller');

router.use(protect);

router.get('/',                                              getSwaps);
router.post('/',                                             requestSwap);
router.patch('/:id/respond',                                 respondSwap);
router.patch('/:id/review', restrictTo('manager', 'superadmin'), reviewSwap);

module.exports = router;
