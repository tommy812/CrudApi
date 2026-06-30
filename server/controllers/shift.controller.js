const Shift = require('../models/shift.model');
const Restaurant = require('../models/restaurant.model');
const { sendRotaEmail } = require('../utils/mailer');

// GET /api/shifts?restaurant=&weekStart=&weekEnd=
const getShifts = async (req, res) => {
    try {
        const { restaurant, weekStart, weekEnd, employee } = req.query;
        const filter = {};

        if (restaurant) filter.restaurant = restaurant;
        if (employee) filter.employee = employee;
        if (weekStart || weekEnd) {
            filter.shiftDate = {};
            if (weekStart) filter.shiftDate.$gte = new Date(weekStart);
            if (weekEnd)   filter.shiftDate.$lte = new Date(weekEnd);
        }

        // Managers can only see their restaurants' shifts
        if (req.user.authRole === 'manager') {
            filter.restaurant = { $in: req.user.restaurants };
        }

        const shifts = await Shift.find(filter)
            .populate('employee', 'firstName middleName lastName profilePicture')
            .populate('restaurant', 'name')
            .populate('jobRole', 'name color')
            .sort({ shiftDate: 1, startTime: 1 });

        res.status(200).json(shifts);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/shifts/:id
const getShift = async (req, res) => {
    try {
        const shift = await Shift.findById(req.params.id)
            .populate('employee', 'firstName lastName')
            .populate('restaurant', 'name')
            .populate('jobRole', 'name color');
        if (!shift) return res.status(404).json({ message: 'Shift not found.' });
        res.status(200).json(shift);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/shifts
const addShift = async (req, res) => {
    try {
        const shift = await Shift.create(req.body);
        const populated = await Shift.findById(shift._id)
            .populate('employee', 'firstName lastName')
            .populate('jobRole', 'name color');
        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/shifts/bulk
const addShifts = async (req, res) => {
    try {
        if (!Array.isArray(req.body)) {
            return res.status(400).json({ message: 'Request body must be an array.' });
        }
        const shifts = await Shift.insertMany(req.body, { ordered: false });
        res.status(201).json({ message: `${shifts.length} shifts created.`, data: shifts });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// PUT /api/shifts/:id
const updateShift = async (req, res) => {
    try {
        const shift = await Shift.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        }).populate('employee', 'firstName lastName').populate('jobRole', 'name color');
        if (!shift) return res.status(404).json({ message: 'Shift not found.' });
        res.status(200).json(shift);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// PATCH /api/shifts/publish  — publish all draft shifts for a week/restaurant
const publishShifts = async (req, res) => {
    try {
        const { restaurant, weekStart, weekEnd } = req.body;
        const filter = { status: 'draft', restaurant };
        if (weekStart) filter.shiftDate = { $gte: new Date(weekStart) };
        if (weekEnd)   filter.shiftDate = { ...filter.shiftDate, $lte: new Date(weekEnd) };

        // Fetch shifts before publishing so we can populate employee data for emails
        const shiftsToPublish = await Shift.find(filter)
            .populate('employee', 'firstName lastName email')
            .populate('jobRole', 'name');

        const result = await Shift.updateMany(filter, { status: 'published' });

        // Send notification emails (fire-and-forget — don't block the response)
        if (shiftsToPublish.length > 0) {
            const venue = await Restaurant.findById(restaurant).select('name').lean();
            const venueName = venue?.name || 'the venue';

            // Group shifts by employee
            const byEmployee = {};
            for (const s of shiftsToPublish) {
                if (!s.employee) continue;
                const empId = String(s.employee._id);
                if (!byEmployee[empId]) byEmployee[empId] = { employee: s.employee, shifts: [] };
                byEmployee[empId].shifts.push(s);
            }

            for (const { employee, shifts } of Object.values(byEmployee)) {
                sendRotaEmail(employee, shifts, venueName).catch(err =>
                    console.error(`[mailer] Failed to send to ${employee.email}:`, err.message)
                );
            }
        }

        res.status(200).json({ message: `${result.modifiedCount} shifts published.` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// DELETE /api/shifts/:id
const deleteShift = async (req, res) => {
    try {
        const shift = await Shift.findByIdAndDelete(req.params.id);
        if (!shift) return res.status(404).json({ message: 'Shift not found.' });
        res.status(200).json({ message: 'Shift deleted.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// DELETE /api/shifts/week  — delete all shifts for a week
const deleteWeekShifts = async (req, res) => {
    try {
        const { restaurant, weekStart, weekEnd } = req.body;
        const filter = { restaurant };
        if (weekStart || weekEnd) {
            filter.shiftDate = {};
            if (weekStart) filter.shiftDate.$gte = new Date(weekStart);
            if (weekEnd)   filter.shiftDate.$lte = new Date(weekEnd);
        }
        const result = await Shift.deleteMany(filter);
        res.status(200).json({ message: `${result.deletedCount} shifts deleted.` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getShifts, getShift, addShift, addShifts, updateShift, publishShifts, deleteShift, deleteWeekShifts };
