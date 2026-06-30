const Shift = require('../models/shift.model');
const User  = require('../models/user.model');

// Calculate worked hours from start/end/break
const calcHours = (startTime, endTime, breakMinutes) => {
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    const totalMins = (eh * 60 + em) - (sh * 60 + sm) - (breakMinutes || 0);
    return Math.max(0, totalMins / 60);
};

// GET /api/payroll?restaurant=&weekStart=&weekEnd=
const getPayrollSummary = async (req, res) => {
    try {
        const { restaurant, weekStart, weekEnd } = req.query;

        const filter = { status: 'published' };
        if (restaurant) filter.restaurant = restaurant;
        if (weekStart || weekEnd) {
            filter.shiftDate = {};
            if (weekStart) filter.shiftDate.$gte = new Date(weekStart);
            if (weekEnd)   filter.shiftDate.$lte = new Date(weekEnd);
        }

        const shifts = await Shift.find(filter)
            .populate('employee', 'firstName middleName lastName payrate')
            .populate('jobRole', 'name');

        // Group by employee
        const byEmployee = {};
        for (const shift of shifts) {
            const emp = shift.employee;
            if (!emp) continue;
            const id = emp._id.toString();
            if (!byEmployee[id]) {
                byEmployee[id] = {
                    employeeId: id,
                    name: [emp.firstName, emp.middleName, emp.lastName].filter(Boolean).join(' '),
                    payrate: emp.payrate,
                    totalHours: 0,
                    totalPay: 0,
                    shifts: [],
                };
            }
            const hours = calcHours(shift.startTime, shift.endTime, shift.breakDuration);
            byEmployee[id].totalHours += hours;
            byEmployee[id].totalPay  += hours * emp.payrate;
            byEmployee[id].shifts.push({
                date: shift.shiftDate,
                startTime: shift.startTime,
                endTime: shift.endTime,
                breakDuration: shift.breakDuration,
                hours,
                role: shift.jobRole?.name || '',
            });
        }

        const rows = Object.values(byEmployee).map(e => ({
            ...e,
            totalHours: Math.round(e.totalHours * 100) / 100,
            totalPay:   Math.round(e.totalPay * 100) / 100,
        }));

        res.status(200).json({ weekStart, weekEnd, rows });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/payroll/csv?restaurant=&weekStart=&weekEnd=
const getPayrollCSV = async (req, res) => {
    try {
        // Reuse summary logic
        req.query = req.query;
        const { restaurant, weekStart, weekEnd } = req.query;

        const filter = { status: 'published' };
        if (restaurant) filter.restaurant = restaurant;
        if (weekStart || weekEnd) {
            filter.shiftDate = {};
            if (weekStart) filter.shiftDate.$gte = new Date(weekStart);
            if (weekEnd)   filter.shiftDate.$lte = new Date(weekEnd);
        }

        const shifts = await Shift.find(filter)
            .populate('employee', 'firstName middleName lastName payrate')
            .populate('jobRole', 'name');

        const byEmployee = {};
        for (const shift of shifts) {
            const emp = shift.employee;
            if (!emp) continue;
            const id = emp._id.toString();
            if (!byEmployee[id]) {
                byEmployee[id] = {
                    name: [emp.firstName, emp.middleName, emp.lastName].filter(Boolean).join(' '),
                    payrate: emp.payrate,
                    totalHours: 0,
                    totalPay: 0,
                };
            }
            const hours = calcHours(shift.startTime, shift.endTime, shift.breakDuration);
            byEmployee[id].totalHours += hours;
            byEmployee[id].totalPay  += hours * emp.payrate;
        }

        const lines = [
            'Employee Name,Pay Rate (£/hr),Total Hours,Total Pay (£)',
            ...Object.values(byEmployee).map(e =>
                `"${e.name}",${e.payrate.toFixed(2)},${e.totalHours.toFixed(2)},${e.totalPay.toFixed(2)}`
            ),
        ];

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="payroll_${weekStart}_${weekEnd}.csv"`);
        res.status(200).send(lines.join('\n'));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getPayrollSummary, getPayrollCSV };
