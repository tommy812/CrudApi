const express = require('express');
const router = express.Router();
const { getUsers, getUser, addUser, updateUser, deleteUser } = require('../controllers/user.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.use(protect);

router.get('/',    restrictTo('superadmin', 'manager'), getUsers);
router.get('/:id', getUser);
router.post('/',   restrictTo('superadmin', 'manager'), addUser);
router.put('/:id', restrictTo('superadmin', 'manager'), updateUser);
router.delete('/:id', restrictTo('superadmin'), deleteUser);

module.exports = router;
