const express = require('express');
const router = express.Router();
const { register, login, getMe, changePassword } = require('../controllers/auth.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.post('/register', protect, restrictTo('superadmin', 'manager'), register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.patch('/change-password', protect, changePassword);

// First-time setup: allow creating the very first superadmin with no auth
router.post('/setup', async (req, res) => {
    const User = require('../models/user.model');
    const { signToken } = require('../utils/jwt');
    try {
        const count = await User.countDocuments();
        if (count > 0) {
            return res.status(403).json({ message: 'Setup already completed.' });
        }
        const user = await User.create({ ...req.body, authRole: 'superadmin' });
        const token = signToken(user._id);
        user.password = undefined;
        res.status(201).json({ token, user });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
