const express = require('express');
const router = express.Router();
const {
    getUnavailabilities, getUnavailability,
    createUnavailability, approveUnavailability, deleteUnavailability,
} = require('../controllers/unavailability.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.use(protect);

router.get('/',    getUnavailabilities);
router.get('/:id', getUnavailability);
router.post('/',   createUnavailability);
router.patch('/:id/approve', restrictTo('superadmin', 'manager'), approveUnavailability);
router.delete('/:id', deleteUnavailability);

module.exports = router;
