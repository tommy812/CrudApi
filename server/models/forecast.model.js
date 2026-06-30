const mongoose = require('mongoose');

const forecastDaySchema = new mongoose.Schema(
    {
        date:          { type: String, required: true }, // YYYY-MM-DD
        salesForecast: { type: Number, default: 0 },
        covers:        { type: Number, default: 0 },
        notes:         { type: String, default: '' },
    },
    { _id: false }
);

const forecastSchema = new mongoose.Schema(
    {
        restaurant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: true,
            index: true,
        },
        weekStartDate: { type: String, required: true, index: true }, // YYYY-MM-DD (Monday)
        days: [forecastDaySchema],
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
);

forecastSchema.index({ restaurant: 1, weekStartDate: 1 }, { unique: true });

module.exports = mongoose.model('Forecast', forecastSchema);
