const { verifyToken } = require('../utils/jwt');
const User = require('../models/user.model');

// Attach req.user if a valid JWT is present
const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Not authenticated. Please log in.' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = verifyToken(token);

        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(401).json({ message: 'User belonging to this token no longer exists.' });
        }

        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token.' });
    }
};

// Restrict to specific auth roles
const restrictTo = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.authRole)) {
        return res.status(403).json({
            message: 'You do not have permission to perform this action.',
        });
    }
    next();
};

module.exports = { protect, restrictTo };
