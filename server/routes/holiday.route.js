const express = require('express');
const router  = express.Router();
const { protect, restrictTo } = require('../middleware/auth.middleware');
const {
    getHolidays,
    getHolidayBalance,
    requestHoliday,
    reviewHoliday,
    deleteHoliday,
} = require('../controllers/holiday.controller');

router.use(protect);

router.get('/',                           getHolidays);
router.get('/balance/:employeeId',        getHolidayBalance);
router.post('/',                          requestHoliday);
router.patch('/:id/review', restrictTo('manager', 'superadmin'), reviewHoliday);
router.delete('/:id',                     deleteHoliday);

module.exports = router;
