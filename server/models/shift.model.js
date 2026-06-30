const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema(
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
        jobRole: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Role',
            default: null,
        },
        shiftDate: {
            type: Date,
            required: [true, 'Shift date is required'],
        },
        startTime: {
            type: String,
            required: [true, 'Start time is required'],
            match: [/^\d{2}:\d{2}$/, 'Start time must be in HH:MM format'],
        },
        endTime: {
            type: String,
            required: [true, 'End time is required'],
            match: [/^\d{2}:\d{2}$/, 'End time must be in HH:MM format'],
        },
        breakDuration: {
            type: Number,
            default: 30,
            min: [0, 'Break duration cannot be negative'],
        },
        notes: {
            type: String,
            trim: true,
            default: '',
        },
        status: {
            type: String,
            enum: ['draft', 'published'],
            default: 'draft',
        },
    },
    { timestamps: true }
);

shiftSchema.index({ shiftDate: 1, restaurant: 1 });
shiftSchema.index({ employee: 1, shiftDate: 1 });

const Shift = mongoose.model('Shift', shiftSchema);
module.exports = Shift;
