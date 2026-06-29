// models/Shift.js
const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Employee',
            required: [true, 'Employee reference is required'],
        },
        shiftDate: {
            type: Date,
            required: [true, 'Shift date is required'],
        },
        startTime: {
            type: String, // Alternatively, use Date type for specific datetime
            required: [true, 'Start time is required'],
            match: [/^\d{2}:\d{2}$/, 'Start time must be in HH:MM format'],
        },
        endTime: {
            type: String, // Alternatively, use Date type
            required: [true, 'End time is required'],
            match: [/^\d{2}:\d{2}$/, 'End time must be in HH:MM format'],
            validate: {
                validator: function (value) {
                    return value > this.startTime;
                },
                message: 'End time must be after start time',
            },
        },
        breakDuration: {
            type: Number, // Duration in minutes
            default: 30,
            min: [0, 'Break duration cannot be negative'],
        },
        notes: {
            type: String,
            trim: true,
            default: '',
        },
    },
    {
        timestamps: true,
    }
);

// Index for efficient querying by shiftDate
shiftSchema.index({ shiftDate: 1 });

const Shift = mongoose.model("Shift",shiftSchema);

module.exports = Shift;

