const User = require('../models/user.model');

// GET /api/users  — managers see their restaurant's staff, superadmin sees all
const getUsers = async (req, res) => {
    try {
        let query = {};

        if (req.user.authRole === 'manager') {
            // Only return users assigned to restaurants this manager manages
            query = { restaurants: { $in: req.user.restaurants } };
        }

        const users = await User.find(query)
            .select('-password')
            .populate('jobRoles', 'name color')
            .populate('restaurants', 'name address.city');

        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/users/:id
const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password')
            .populate('jobRoles', 'name color')
            .populate('restaurants', 'name address');

        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.status(200).json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/users  — create employee (manager or superadmin)
const addUser = async (req, res) => {
    try {
        const {
            firstName, middleName, lastName, email, password,
            phoneNumber, authRole, jobRoles, restaurants,
            payrate, minHoursPerWeek, maxHoursPerWeek,
            hireDate, profilePicture, emergencyContact,
        } = req.body;

        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: 'Email already in use.' });

        const user = await User.create({
            firstName, middleName, lastName, email,
            password: password || 'ChangeMe123!', // temp password
            phoneNumber, authRole: authRole || 'staff',
            jobRoles: jobRoles || [],
            restaurants: restaurants || [],
            payrate: payrate || 0,
            minHoursPerWeek: minHoursPerWeek || 0,
            maxHoursPerWeek: maxHoursPerWeek || 48,
            hireDate: hireDate || null,
            profilePicture: profilePicture || '',
            emergencyContact: emergencyContact || {},
        });

        const populated = await User.findById(user._id)
            .select('-password')
            .populate('jobRoles', 'name color')
            .populate('restaurants', 'name');

        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// PUT /api/users/:id
const updateUser = async (req, res) => {
    try {
        // Never allow password update through this endpoint
        const { password, ...updates } = req.body;

        const user = await User.findByIdAndUpdate(req.params.id, updates, {
            new: true,
            runValidators: true,
        })
            .select('-password')
            .populate('jobRoles', 'name color')
            .populate('restaurants', 'name');

        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.status(200).json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// DELETE /api/users/:id — soft delete (set inactive)
const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { status: 'inactive' },
            { new: true }
        );
        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.status(200).json({ message: 'Employee deactivated successfully.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getUsers, getUser, addUser, updateUser, deleteUser };
