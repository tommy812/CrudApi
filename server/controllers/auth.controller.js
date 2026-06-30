const User = require('../models/user.model');
const { signToken } = require('../utils/jwt');

const sendTokenResponse = (user, statusCode, res) => {
    const token = signToken(user._id);
    // Don't send password back
    user.password = undefined;
    res.status(statusCode).json({ token, user });
};

// POST /api/auth/register  (superadmin only after first setup)
const register = async (req, res) => {
    try {
        const { firstName, middleName, lastName, email, password, authRole, payrate, minHoursPerWeek } = req.body;

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: 'Email already in use.' });
        }

        const user = await User.create({
            firstName,
            middleName: middleName || '',
            lastName,
            email,
            password,
            authRole: authRole || 'staff',
            payrate: payrate || 0,
            minHoursPerWeek: minHoursPerWeek || 0,
        });

        sendTokenResponse(user, 201, res);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/auth/login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password.' });
        }

        const user = await User.findOne({ email }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Incorrect email or password.' });
        }

        if (user.status === 'inactive') {
            return res.status(403).json({ message: 'Your account has been deactivated. Contact your manager.' });
        }

        sendTokenResponse(user, 200, res);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/auth/me
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate('jobRoles', 'name color')
            .populate('restaurants', 'name address');
        res.status(200).json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// PATCH /api/auth/change-password
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id).select('+password');

        if (!(await user.comparePassword(currentPassword))) {
            return res.status(401).json({ message: 'Current password is incorrect.' });
        }

        user.password = newPassword;
        await user.save();

        sendTokenResponse(user, 200, res);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { register, login, getMe, changePassword };
