const ShiftSwap = require('../models/shiftSwap.model');
const Shift     = require('../models/shift.model');

const populate = q => q
    .populate('requesterEmployee', 'firstName lastName')
    .populate('targetEmployee', 'firstName lastName')
    .populate({ path: 'requesterShift', populate: { path: 'jobRole', select: 'name' } })
    .populate({ path: 'targetShift',    populate: { path: 'jobRole', select: 'name' } })
    .populate('reviewedBy', 'firstName lastName');

// GET /api/shift-swaps?restaurant=
const getSwaps = async (req, res) => {
    try {
        const { restaurant } = req.query;
        let filter = {};

        if (req.user.authRole === 'superadmin') {
            if (restaurant) filter.restaurant = restaurant;
        } else if (req.user.authRole === 'manager') {
            filter.restaurant = restaurant || { $in: req.user.restaurants };
        } else {
            // Staff see swaps they initiated or are the target of
            filter.$or = [
                { requesterEmployee: req.user._id },
                { targetEmployee:    req.user._id },
            ];
        }

        const swaps = await populate(ShiftSwap.find(filter).sort({ createdAt: -1 }));
        res.status(200).json(swaps);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/shift-swaps — employee initiates a swap request
const requestSwap = async (req, res) => {
    try {
        const { requesterShiftId, targetShiftId, requesterNote } = req.body;

        const [rShift, tShift] = await Promise.all([
            Shift.findById(requesterShiftId).populate('employee', 'firstName lastName'),
            Shift.findById(targetShiftId).populate('employee', 'firstName lastName'),
        ]);

        if (!rShift || !tShift) return res.status(404).json({ message: 'One or both shifts not found.' });

        // Verify requester owns the requester shift
        if (String(rShift.employee._id) !== String(req.user._id)) {
            return res.status(403).json({ message: 'You can only swap your own shifts.' });
        }

        const swap = await ShiftSwap.create({
            requesterShift:    requesterShiftId,
            requesterEmployee: req.user._id,
            targetShift:       targetShiftId,
            targetEmployee:    tShift.employee._id,
            restaurant:        rShift.restaurant,
            requesterNote:     requesterNote || '',
        });

        res.status(201).json(await populate(ShiftSwap.findById(swap._id)));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// PATCH /api/shift-swaps/:id/respond — target employee accepts or rejects
const respondSwap = async (req, res) => {
    try {
        const { accept, targetNote } = req.body;
        const swap = await ShiftSwap.findById(req.params.id);
        if (!swap) return res.status(404).json({ message: 'Swap not found.' });

        if (String(swap.targetEmployee) !== String(req.user._id)) {
            return res.status(403).json({ message: 'Only the target employee can respond.' });
        }
        if (swap.status !== 'pending_target') {
            return res.status(400).json({ message: 'This swap is no longer awaiting your response.' });
        }

        swap.targetNote = targetNote || '';
        swap.status     = accept ? 'pending_manager' : 'rejected';
        await swap.save();

        res.status(200).json(await populate(ShiftSwap.findById(swap._id)));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// PATCH /api/shift-swaps/:id/review — manager approves or rejects
const reviewSwap = async (req, res) => {
    try {
        const { approve, managerNote } = req.body;
        const swap = await ShiftSwap.findById(req.params.id);
        if (!swap) return res.status(404).json({ message: 'Swap not found.' });

        if (swap.status !== 'pending_manager') {
            return res.status(400).json({ message: 'Swap is not awaiting manager review.' });
        }

        swap.managerNote = managerNote || '';
        swap.reviewedBy  = req.user._id;
        swap.reviewedAt  = new Date();

        if (approve) {
            // Swap the employee fields on both shifts
            const [rShift, tShift] = await Promise.all([
                Shift.findById(swap.requesterShift),
                Shift.findById(swap.targetShift),
            ]);
            if (!rShift || !tShift) return res.status(404).json({ message: 'Shifts no longer exist.' });

            const tempEmp = rShift.employee;
            rShift.employee = tShift.employee;
            tShift.employee = tempEmp;
            await Promise.all([rShift.save(), tShift.save()]);

            swap.status = 'approved';
        } else {
            swap.status = 'rejected';
        }

        await swap.save();
        res.status(200).json(await populate(ShiftSwap.findById(swap._id)));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getSwaps, requestSwap, respondSwap, reviewSwap };
