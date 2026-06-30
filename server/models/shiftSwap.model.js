const mongoose = require('mongoose');

const shiftSwapSchema = new mongoose.Schema(
    {
        requesterShift: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Shift',
            required: true,
        },
        requesterEmployee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        targetShift: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Shift',
            required: true,
        },
        targetEmployee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: true,
        },
        // pending_target: waiting for target employee to accept/reject
        // pending_manager: target accepted, waiting for manager approval
        // approved: manager approved — shifts have been swapped
        // rejected: rejected at any stage
        status: {
            type: String,
            enum: ['pending_target', 'pending_manager', 'approved', 'rejected'],
            default: 'pending_target',
        },
        requesterNote: { type: String, trim: true, default: '' },
        targetNote:    { type: String, trim: true, default: '' },
        managerNote:   { type: String, trim: true, default: '' },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        reviewedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

shiftSwapSchema.index({ restaurant: 1, status: 1 });
shiftSwapSchema.index({ requesterEmployee: 1 });
shiftSwapSchema.index({ targetEmployee: 1 });

const ShiftSwap = mongoose.model('ShiftSwap', shiftSwapSchema);
module.exports = ShiftSwap;
