const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Restaurant name is required'],
            trim: true,
        },
        address: {
            line1: { type: String, trim: true, default: '' },
            city:  { type: String, trim: true, default: '' },
            postcode: { type: String, trim: true, default: '' },
            country: { type: String, trim: true, default: 'UK' },
        },
        // Used for weather API calls
        latitude:  { type: Number, default: null },
        longitude: { type: Number, default: null },
        timezone: { type: String, default: 'Europe/London' },
        phone: { type: String, trim: true, default: '' },
        email: { type: String, trim: true, default: '' },
        openingHours: {
            monday:    { open: String, close: String },
            tuesday:   { open: String, close: String },
            wednesday: { open: String, close: String },
            thursday:  { open: String, close: String },
            friday:    { open: String, close: String },
            saturday:  { open: String, close: String },
            sunday:    { open: String, close: String },
        },
        defaultBreakDuration: { type: Number, default: 30 },
        status: {
            type: String,
            enum: ['active', 'inactive'],
            default: 'active',
        },
    },
    { timestamps: true }
);

const Restaurant = mongoose.model('Restaurant', restaurantSchema);
module.exports = Restaurant;
