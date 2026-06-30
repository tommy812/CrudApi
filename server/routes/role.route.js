const express = require('express');
const router = express.Router();
const { getRoles, getRole, addRole, addRoles, updateRole, deleteRole } = require('../controllers/role.controller.js');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.use(protect);

router.get('/',    getRoles);
router.get('/:id', getRole);
router.post('/',      restrictTo('superadmin', 'manager'), addRole);
router.post('/bulk',  restrictTo('superadmin'), addRoles);
router.put('/:id',    restrictTo('superadmin', 'manager'), updateRole);
router.delete('/:id', restrictTo('superadmin'), deleteRole);

module.exports = router;
