const mongoose = require('mongoose');

const recurringDaySchema = new mongoose.Schema(
    {
        day: {
            type: String,
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            required: true,
        },
        time: {
            type: String,
            default: 'All Day', // e.g. "All Day", "AM", "PM", "09:00-13:00"
        },
    },
    { _id: false }
);

const unavailabilitySchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Employee reference is required'],
        },
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Restaurant',
            default: null, // null = applies to all their restaurants
        },
        type: {
            type: String,
            enum: ['recurring', 'one-off'],
            required: true,
        },
        reason: {
            type: String,
            trim: true,
            default: '',
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
        },
        requestedOn: {
            type: Date,
            default: Date.now,
        },
        approvedOn: {
            type: Date,
            default: null,
        },
        approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        // Recurring: which days of the week
        unavailableDays: {
            type: [recurringDaySchema],
            default: undefined,
        },
        // One-off: single date or date range
        date: {
            type: Date,
            default: null,
        },
        dateRange: {
            from: { type: Date, default: null },
            to:   { type: Date, default: null },
        },
        // AM / PM / All Day for one-off single-date entries
        time: {
            type: String,
            default: null,
        },
    },
    { timestamps: true }
);

unavailabilitySchema.index({ employee: 1, status: 1 });

const Unavailability = mongoose.model('Unavailability', unavailabilitySchema);
module.exports = Unavailability;
