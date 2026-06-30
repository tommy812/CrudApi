const mongoose = require('mongoose');

const holidaySchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Employee reference is required'],
        },
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: [true, 'Restaurant reference is required'],
        },
        startDate: {
            type: Date,
            required: [true, 'Start date is required'],
        },
        endDate: {
            type: Date,
            required: [true, 'End date is required'],
        },
        totalDays: {
            type: Number,
            required: true,
            min: [0.5, 'Minimum 0.5 days'],
        },
        type: {
            type: String,
            enum: ['annual', 'sick', 'unpaid'],
            default: 'annual',
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
        },
        notes: {
            type: String,
            trim: true,
            default: '',
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        reviewedAt: {
            type: Date,
            default: null,
        },
        managerNote: {
            type: String,
            trim: true,
            default: '',
        },
    },
    { timestamps: true }
);

holidaySchema.index({ employee: 1, startDate: -1 });
holidaySchema.index({ restaurant: 1, status: 1 });

const Holiday = mongoose.model('Holiday', holidaySchema);
module.exports = Holiday;
