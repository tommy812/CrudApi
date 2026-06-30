const Forecast = require('../models/forecast.model');

const getForecast = async (req, res) => {
    try {
        const { restaurant, weekStartDate } = req.query;
        if (!restaurant || !weekStartDate) {
            return res.status(400).json({ message: 'restaurant and weekStartDate query params required.' });
        }
        const doc = await Forecast.findOne({ restaurant, weekStartDate });
        res.status(200).json(doc || { restaurant, weekStartDate, days: [] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const upsertForecast = async (req, res) => {
    try {
        const { restaurant, weekStartDate, days } = req.body;
        if (!restaurant || !weekStartDate || !Array.isArray(days)) {
            return res.status(400).json({ message: 'restaurant, weekStartDate, and days[] required.' });
        }
        const doc = await Forecast.findOneAndUpdate(
            { restaurant, weekStartDate },
            { restaurant, weekStartDate, days, createdBy: req.user._id },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        res.status(200).json(doc);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getForecast, upsertForecast };
