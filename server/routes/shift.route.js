const express = require('express');
const router = express.Router();
const {
    getShifts, getShift, addShift, addShifts,
    updateShift, publishShifts, deleteShift, deleteWeekShifts,
} = require('../controllers/shift.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.use(protect);

router.get('/',           getShifts);
router.get('/:id',        getShift);
router.post('/',          restrictTo('superadmin', 'manager'), addShift);
router.post('/bulk',      restrictTo('superadmin', 'manager'), addShifts);
router.patch('/publish',  restrictTo('superadmin', 'manager'), publishShifts);
router.delete('/week',    restrictTo('superadmin', 'manager'), deleteWeekShifts);
router.put('/:id',        restrictTo('superadmin', 'manager'), updateShift);
router.delete('/:id',     restrictTo('superadmin', 'manager'), deleteShift);

module.exports = router;
