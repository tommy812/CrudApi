const Unavailability = require('../models/unavailability.model');

const getUnavailabilities = async (req, res) => {
    try {
        const { employee, restaurant, status } = req.query;
        const filter = {};
        if (employee)   filter.employee   = employee;
        if (restaurant) filter.restaurant = restaurant;
        if (status)     filter.status     = status;

        if (req.user.authRole === 'staff') {
            filter.employee = req.user._id;
        }

        const items = await Unavailability.find(filter)
            .populate('employee', 'firstName lastName profilePicture')
            .populate('approvedBy', 'firstName lastName')
            .sort({ requestedOn: -1 });

        res.status(200).json(items);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getUnavailability = async (req, res) => {
    try {
        const item = await Unavailability.findById(req.params.id)
            .populate('employee', 'firstName lastName')
            .populate('approvedBy', 'firstName lastName');
        if (!item) return res.status(404).json({ message: 'Record not found.' });
        res.status(200).json(item);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createUnavailability = async (req, res) => {
    try {
        const employeeId = req.user.authRole === 'staff' ? req.user._id : req.body.employee;
        const item = await Unavailability.create({ ...req.body, employee: employeeId });
        res.status(201).json(item);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// PATCH /api/unavailability/:id/approve
const approveUnavailability = async (req, res) => {
    try {
        const { action } = req.body; // 'approved' | 'rejected'
        const item = await Unavailability.findByIdAndUpdate(
            req.params.id,
            {
                status: action,
                approvedOn: new Date(),
                approvedBy: req.user._id,
            },
            { new: true }
        ).populate('employee', 'firstName lastName').populate('approvedBy', 'firstName lastName');

        if (!item) return res.status(404).json({ message: 'Record not found.' });
        res.status(200).json(item);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const deleteUnavailability = async (req, res) => {
    try {
        const item = await Unavailability.findByIdAndDelete(req.params.id);
        if (!item) return res.status(404).json({ message: 'Record not found.' });
        res.status(200).json({ message: 'Unavailability record deleted.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    getUnavailabilities,
    getUnavailability,
    createUnavailability,
    approveUnavailability,
    deleteUnavailability,
};
