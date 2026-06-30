const Holiday = require('../models/holiday.model');
const User    = require('../models/user.model');

// UK statutory entitlement: 5.6 weeks = 28 days full-time (37.5h/week)
const FULL_TIME_HOURS = 37.5;
const FULL_TIME_DAYS  = 28;

/**
 * Calculate a UK statutory holiday entitlement for an employee.
 * Returns { entitlement, leaveYearStart, leaveYearEnd }
 */
function calcEntitlement(employee) {
    const weeklyHours = employee.minHoursPerWeek || FULL_TIME_HOURS;
    const entitlement = Math.min(FULL_TIME_DAYS, (weeklyHours / FULL_TIME_HOURS) * FULL_TIME_DAYS);

    // Leave year: rolling 12 months from hire date anniversary
    const hireDate = employee.hireDate ? new Date(employee.hireDate) : new Date();
    const now = new Date();

    const leaveYearStart = new Date(hireDate);
    leaveYearStart.setFullYear(now.getFullYear());
    if (leaveYearStart > now) leaveYearStart.setFullYear(now.getFullYear() - 1);

    const leaveYearEnd = new Date(leaveYearStart);
    leaveYearEnd.setFullYear(leaveYearEnd.getFullYear() + 1);
    leaveYearEnd.setDate(leaveYearEnd.getDate() - 1);

    return { entitlement: parseFloat(entitlement.toFixed(1)), leaveYearStart, leaveYearEnd };
}

// Count working days between two dates (Mon–Fri, inclusive)
function countWorkingDays(start, end) {
    let count = 0;
    const cur = new Date(start);
    while (cur <= end) {
        const day = cur.getDay();
        if (day !== 0 && day !== 6) count++;
        cur.setDate(cur.getDate() + 1);
    }
    return count;
}

// GET /api/holidays — managers see all for restaurant; staff see own
const getHolidays = async (req, res) => {
    try {
        const { restaurant } = req.query;
        const filter = {};

        if (req.user.authRole === 'superadmin') {
            if (restaurant) filter.restaurant = restaurant;
        } else if (req.user.authRole === 'manager') {
            filter.restaurant = restaurant || { $in: req.user.restaurants };
        } else {
            filter.employee = req.user._id;
        }

        const holidays = await Holiday.find(filter)
            .populate('employee', 'firstName lastName')
            .populate('reviewedBy', 'firstName lastName')
            .sort({ startDate: -1 });

        res.status(200).json(holidays);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/holidays/balance/:employeeId
const getHolidayBalance = async (req, res) => {
    try {
        const employee = await User.findById(req.params.employeeId).select('firstName lastName minHoursPerWeek hireDate');
        if (!employee) return res.status(404).json({ message: 'Employee not found.' });

        const { entitlement, leaveYearStart, leaveYearEnd } = calcEntitlement(employee);

        const approved = await Holiday.find({
            employee: employee._id,
            type: 'annual',
            status: 'approved',
            startDate: { $gte: leaveYearStart },
            endDate:   { $lte: leaveYearEnd },
        });

        const used = approved.reduce((sum, h) => sum + h.totalDays, 0);
        const remaining = parseFloat((entitlement - used).toFixed(1));

        res.status(200).json({
            entitlement,
            used: parseFloat(used.toFixed(1)),
            remaining,
            leaveYearStart,
            leaveYearEnd,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/holidays — staff submit a request
const requestHoliday = async (req, res) => {
    try {
        const { restaurant, startDate, endDate, type, notes } = req.body;

        const start = new Date(startDate);
        const end   = new Date(endDate);
        if (end < start) return res.status(400).json({ message: 'End date must be on or after start date.' });

        const totalDays = countWorkingDays(start, end);
        if (totalDays < 1) return res.status(400).json({ message: 'No working days in selected range.' });

        const holiday = await Holiday.create({
            employee:   req.user._id,
            restaurant,
            startDate:  start,
            endDate:    end,
            totalDays,
            type:       type || 'annual',
            notes:      notes || '',
        });

        const populated = await Holiday.findById(holiday._id)
            .populate('employee', 'firstName lastName');

        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// PATCH /api/holidays/:id/review — managers approve or reject
const reviewHoliday = async (req, res) => {
    try {
        const { status, managerNote } = req.body;
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'status must be "approved" or "rejected".' });
        }

        const holiday = await Holiday.findByIdAndUpdate(
            req.params.id,
            {
                status,
                managerNote: managerNote || '',
                reviewedBy:  req.user._id,
                reviewedAt:  new Date(),
            },
            { new: true, runValidators: true }
        ).populate('employee', 'firstName lastName').populate('reviewedBy', 'firstName lastName');

        if (!holiday) return res.status(404).json({ message: 'Holiday request not found.' });

        res.status(200).json(holiday);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// DELETE /api/holidays/:id — staff can cancel their own pending requests
const deleteHoliday = async (req, res) => {
    try {
        const holiday = await Holiday.findById(req.params.id);
        if (!holiday) return res.status(404).json({ message: 'Holiday request not found.' });

        // Staff can only delete their own pending requests
        if (req.user.authRole === 'staff' && String(holiday.employee) !== String(req.user._id)) {
            return res.status(403).json({ message: 'Not authorised.' });
        }
        if (req.user.authRole === 'staff' && holiday.status !== 'pending') {
            return res.status(400).json({ message: 'Can only cancel pending requests.' });
        }

        await holiday.deleteOne();
        res.status(200).json({ message: 'Holiday request cancelled.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getHolidays, getHolidayBalance, requestHoliday, reviewHoliday, deleteHoliday };
