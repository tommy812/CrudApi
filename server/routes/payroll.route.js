const express = require('express');
const router = express.Router();
const { getPayrollSummary, getPayrollCSV } = require('../controllers/payroll.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.use(protect, restrictTo('superadmin', 'manager'));

router.get('/',    getPayrollSummary);
router.get('/csv', getPayrollCSV);

module.exports = router;
